# Local development demo dataset

The API seeds this dataset only in ASP.NET Core `Development` with `DemoData:Enabled=true`. Use a local SQL Server or LocalDB instance with the existing Namaa schema. Set `DemoData:DatabaseName` to the exact development catalog configured in `ConnectionStrings:DefaultConnection`. The seeder rejects remote server names, failover partners, system catalogs, and catalog mismatches.

Use a private local terminal or your IDE's **Manage User Secrets** command for the API project to set `DemoData:UserPassword`. Choose a separate password of at least 12 characters. The 25 demo accounts share this local-only password and each stores an individually salted hash. Their fictional login addresses run from `staff01@namaa-demo.example` to `staff25@namaa-demo.example`. The last three accounts are inactive. Do not reuse the Administrator password.

From the repository root, set the opt-in environment variables for the current PowerShell session and start the API:

```powershell
$env:DemoData__DatabaseName = 'NamaaProjects' # Replace with the configured local development catalog.
$env:DemoData__Enabled = 'true'
dotnet run --project src/Namaa.Api --launch-profile http
```

The existing Administrator bootstrap runs first. When seeding, the API uses the configured bootstrap account or the only active Administrator as the actor for existing business commands. If there are multiple active Administrators, set `DemoData:AdministratorEmail` to the intended account through User Secrets or the environment. The actor's account and password remain as configured. The API logs a completion message, or reports that the dataset is already initialized on a subsequent opt-in start. You can turn off the opt-in after the first run. The password is required only when creating the dataset.

The seeder uses the existing `NAMAA-DEMO-` code namespace for business records. It provisions missing supported roles and adds staff, customers, services and quotations before projects and their children. Branches, cost centers and the chart of accounts precede procurement, invoices, settlements and journal posting. The fifth demo branch identifies the committed dataset version. Keep that branch code and its address intact if you intend to keep the opt-in enabled. Restarts preserve subsequent edits to demo records.

The SQL Server transaction and database-scoped lock cover the demo records and command-generated audit and notification records. Files are UTF-8 text and use the configured project upload policy and local file storage. The seeder compensates completed uploads on a seed rollback. A process interruption or uncertain commit can leave an unreferenced local file. Keep the configured storage root available if you want to download demo files.

Quotations include five quotation-level installment records, which is the payment-term model available in this schema. Journals are a balanced, posted sample linked to 15 sales invoices and their receipts and 15 purchases and their vouchers. Memberships, task assignments, and issued invoices generate their normal notifications. Historical project statuses use existing domain transitions. Audit timestamps reflect the actual seed run.
