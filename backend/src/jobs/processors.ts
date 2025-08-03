import { Job } from 'bull';
import { Application, PatchFact, VersionState, EolFact, HardenRun, ScanRun } from '../models';
import { logger } from '../lib/logger';
import { vendorConnectorFactory, VendorKey } from '../connectors/vendors';

interface InventoryJobData {
  hostname: string;
  os: string;
  apps: Array<{
    name: string;
    version: string;
    vendor?: string;
  }>;
  userId?: string;
  requestId?: string;
}

interface VendorSyncJobData {
  vendorKey: string;
  userId?: string;
  requestId?: string;
}

interface HardenJobData {
  targets: string[];
  options: Record<string, any>;
  userId?: string;
  requestId?: string;
}

interface ScanJobData {
  targets: string[];
  scanType: 'nmap' | 'dependency' | 'configuration' | 'authenticated';
  options: Record<string, any>;
  userId?: string;
  requestId?: string;
}

export async function processInventoryJob(job: Job<InventoryJobData>): Promise<void> {
  const { hostname, os, apps, requestId } = job.data;

  try {
    logger.info({ hostname, os, appCount: apps.length, requestId }, 'Processing inventory job');

    for (const app of apps) {
      // Check if application already exists
      let application = await Application.findOne({ 
        name: app.name, 
        version: app.version 
      });

      if (!application) {
        // Create new application
        application = new Application({
          name: app.name,
          version: app.version,
          vendor: app.vendor || 'unknown',
          projectId: 'default-project',
          hostname,
          os,
          status: 'active'
        });
        await application.save();
        logger.info({ appName: app.name, appVersion: app.version, requestId }, 'Created new application');
      } else {
        // Update existing application
        application.hostname = hostname;
        application.os = os;
        application.status = 'active';
        application.lastSeen = new Date();
        await application.save();
        logger.info({ appName: app.name, appVersion: app.version, requestId }, 'Updated existing application');
      }

      // Fetch patch information from vendor connectors
      if (app.vendor) {
        try {
          const connector = vendorConnectorFactory.getConnector(app.vendor as VendorKey);
          if (connector) {
            const patchFact = await connector.fetchLatestPatch(app.name, app.version);
            
            // Save patch fact
            const newPatchFact = new PatchFact({
              applicationId: application._id,
              source: patchFact.source,
              vendorKey: patchFact.vendorKey,
              releaseId: patchFact.releaseId,
              releaseDate: patchFact.releaseDate,
              patchType: patchFact.patchType,
              affectedProducts: patchFact.affectedProducts,
              cves: patchFact.cves,
              current: patchFact.current,
              referenceUrl: patchFact.referenceUrl,
              fetchedAt: patchFact.fetchedAt
            });
            await newPatchFact.save();
            
            logger.info({ 
              appName: app.name, 
              patchId: patchFact.releaseId, 
              requestId 
            }, 'Fetched and saved patch information');
          }
        } catch (error) {
          logger.error({ 
            error: (error as Error).message,
            appName: app.name, 
            vendor: app.vendor, 
            requestId 
          }, 'Failed to fetch patch information from vendor');
        }
      }

      // Create version state
      const versionState = new VersionState({
        applicationId: application._id,
        version: app.version,
        status: 'active',
        lastSeen: new Date(),
        hostname
      });
      await versionState.save();
    }

    logger.info({ hostname, processedApps: apps.length, requestId }, 'Inventory job completed successfully');
  } catch (error) {
    logger.error({ 
      error: (error as Error).message,
      hostname, 
      requestId 
    }, 'Inventory job failed');
    throw error;
  }
}

export async function processVendorSyncJob(job: Job<VendorSyncJobData>): Promise<void> {
  const { vendorKey, requestId } = job.data;

  try {
    logger.info({ vendorKey, requestId }, 'Processing vendor sync job');

    const connector = vendorConnectorFactory.getConnector(vendorKey as VendorKey);
    if (!connector) {
      throw new Error(`No connector found for vendor: ${vendorKey}`);
    }

    // Get all applications for this vendor
    const applications = await Application.find({ vendor: vendorKey });
    
    for (const app of applications) {
      try {
        // Fetch latest patch information
        const patchFact = await connector.fetchLatestPatch(app.name, app.version);
        
        // Save patch fact
        const newPatchFact = new PatchFact({
          applicationId: app._id,
          source: patchFact.source,
          vendorKey: patchFact.vendorKey,
          releaseId: patchFact.releaseId,
          releaseDate: patchFact.releaseDate,
          patchType: patchFact.patchType,
          affectedProducts: patchFact.affectedProducts,
          cves: patchFact.cves,
          current: patchFact.current,
          referenceUrl: patchFact.referenceUrl,
          fetchedAt: patchFact.fetchedAt
        });
        await newPatchFact.save();
        
        // Fetch EOL information
        const eolFact = await connector.fetchEolInfo(app.name);
        
        // Save EOL fact
        const newEolFact = new EolFact({
          applicationId: app._id,
          vendorKey: eolFact.vendorKey,
          product: eolFact.product,
          majorVersion: eolFact.majorVersion,
          eolDate: eolFact.eolDate,
          eoslDate: eolFact.eoslDate,
          latestMajor: eolFact.latestMajor,
          latestMajorEol: eolFact.latestMajorEol,
          sourceUrl: eolFact.sourceUrl,
          fetchedAt: eolFact.fetchedAt
        });
        await newEolFact.save();

        logger.info({ 
          appName: app.name, 
          vendorKey, 
          requestId 
        }, 'Synced vendor data for application');
      } catch (error) {
        logger.error({ 
          error: (error as Error).message,
          appName: app.name, 
          vendorKey, 
          requestId 
        }, 'Failed to sync vendor data for application');
      }
    }

    logger.info({ vendorKey, processedApps: applications.length, requestId }, 'Vendor sync job completed successfully');
  } catch (error) {
    logger.error({ 
      error: (error as Error).message,
      vendorKey, 
      requestId 
    }, 'Vendor sync job failed');
    throw error;
  }
}

export async function processHardenJob(job: Job<HardenJobData>): Promise<void> {
  const { targets, options, requestId } = job.data;

  try {
    logger.info({ targets, options, requestId }, 'Processing hardening job');

    // Create hardening run record
    const hardenRun = new HardenRun({
      targets,
      options,
      status: 'running',
      startedAt: new Date(),
      requestId
    });
    await hardenRun.save();

    // Simulate hardening process
    await new Promise(resolve => setTimeout(resolve, 5000)); // 5 second delay

    const results = {
      totalChecks: 50,
      passedChecks: 45,
      failedChecks: 5,
      remediatedIssues: 3,
      remainingIssues: 2,
      complianceScore: 90,
      details: [
        {
          check: 'Password Policy',
          status: 'passed',
          description: 'Password complexity requirements are properly configured'
        },
        {
          check: 'Firewall Rules',
          status: 'failed',
          description: 'Default firewall rules need to be hardened',
          remediation: 'Configure restrictive firewall rules'
        }
      ]
    };

    // Update hardening run with results
    hardenRun.status = 'completed';
    hardenRun.completedAt = new Date();
    hardenRun.results = {
      checksPerformed: results.totalChecks,
      checksPassed: results.passedChecks,
      checksFailed: results.failedChecks,
      remediationsApplied: results.remediatedIssues
    };
    await hardenRun.save();

    logger.info({ 
      runId: hardenRun._id, 
      complianceScore: results.complianceScore, 
      requestId 
    }, 'Hardening job completed successfully');
  } catch (error) {
    logger.error({ 
      error: (error as Error).message,
      targets, 
      requestId 
    }, 'Hardening job failed');
    throw error;
  }
}

export async function processScanJob(job: Job<ScanJobData>): Promise<void> {
  const { targets, scanType, options, requestId } = job.data;

  try {
    logger.info({ targets, scanType, options, requestId }, 'Processing security scan job');

    // Create scan run record
    const scanRun = new ScanRun({
      targets,
      scanType,
      options,
      status: 'running',
      startedAt: new Date(),
      requestId
    });
    await scanRun.save();

    // Simulate scanning process
    await new Promise(resolve => setTimeout(resolve, 8000)); // 8 second delay

    let vulnerabilities: any[] = [];
    
    if (scanType === 'nmap') {
      vulnerabilities = [
        {
          id: 'VULN-001',
          title: 'Open SSH Port',
          severity: 'medium',
          description: 'SSH port 22 is open and accessible',
          cve: 'N/A',
          port: 22,
          service: 'ssh'
        },
        {
          id: 'VULN-002',
          title: 'Weak SSL/TLS Configuration',
          severity: 'high',
          description: 'Server supports weak SSL/TLS protocols',
          cve: 'CVE-2016-2183',
          port: 443,
          service: 'https'
        }
      ];
    } else if (scanType === 'dependency') {
      vulnerabilities = [
        {
          id: 'VULN-003',
          title: 'Outdated jQuery Library',
          severity: 'medium',
          description: 'jQuery version 1.12.4 has known vulnerabilities',
          cve: 'CVE-2020-11022',
          component: 'jquery',
          version: '1.12.4'
        }
      ];
    } else if (scanType === 'configuration') {
      vulnerabilities = [
        {
          id: 'VULN-004',
          title: 'Weak Password Policy',
          severity: 'high',
          description: 'Password policy does not enforce complexity requirements',
          cve: 'N/A',
          setting: 'password_policy'
        }
      ];
    }

    const criticalIssues = vulnerabilities.filter(v => v.severity === 'critical').length;

    // Update scan run with results
    scanRun.status = 'completed';
    scanRun.completedAt = new Date();
    scanRun.results = {
      vulnerabilitiesFound: vulnerabilities.length,
      criticalIssues
    };
    await scanRun.save();

    logger.info({ 
      runId: scanRun._id, 
      vulnerabilitiesFound: vulnerabilities.length, 
      requestId 
    }, 'Security scan job completed successfully');
  } catch (error) {
    logger.error({ 
      error: (error as Error).message,
      targets, 
      scanType, 
      requestId 
    }, 'Security scan job failed');
    throw error;
  }
} 