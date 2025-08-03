# Security Scanning Methods

## Pentest-style Recon (Network)
- Use `nmap_scan.sh` for service discovery + basic vuln scripts.
- Store XML output and upload summary into /scan/run API.

## Dependency Scans
- Container/OS packages: Trivy or Grype (CI/CD friendly).

## Config/Baseline
- Linux: Lynis
- Kubernetes: kube-bench, kubescape
- Ansible roles: ansible-lint

## Authenticated Checks (Optional)
- Use SSH/WinRM modules to run check commands and collect evidence JSON for upload (offline-friendly).

> Always run scans with an approved scope and change ticket. Keep evidence in artifacts with hashes.
