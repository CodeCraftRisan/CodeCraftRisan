# Hi, I'm Risan

**CSE graduate from Ahsanullah University of Science and Technology (AUST)**  
Backend development · Business software · Application support

I like working on the parts of software that matter when something goes wrong. What happens if two patients book the same slot? How does a technician trace a device from a fault report to its return?

I'm open to early-career roles in backend development, ERP implementation and technical support.

## Selected work

| Project | What to explore | Tools |
| --- | --- | --- |
| [MedCore](https://github.com/CodeCraftRisan/medcore) | How the booking API handles competing requests, duplicate payment events and late refunds | TypeScript, MongoDB, Redis, Docker |
| [Project Management System](https://github.com/CodeCraftRisan/Project_Management_System) | How teams assign tasks, set priorities and filter work by status | Laravel, Inertia.js, React |
| [Device Maintenance Tracker](https://github.com/CodeCraftRisan/biman-fleet-app) | A browser prototype for tracking devices by serial number, recording repairs and exporting service logs | JavaScript, HTML, CSV |
| [BlockRelief Fabric](https://github.com/CodeCraftRisan/BlockRelief-_Fabric) | A research prototype for coordinating disaster relief across organizations and tracking donations | Go, Hyperledger Fabric, Python |

## A closer look

- **Backend reliability** · [Booking concurrency tests](https://github.com/CodeCraftRisan/medcore/blob/main/apps/api/src/__tests__/booking.concurrency.test.ts) check that only one request wins a contested slot. [Payment tests](https://github.com/CodeCraftRisan/medcore/blob/main/apps/api/src/__tests__/payment.webhook.test.ts) cover missed notifications and retries.
- **Business workflows** · [Task validation](https://github.com/CodeCraftRisan/Project_Management_System/blob/Develop/app/Http/Requests/StoreTaskRequest.php) checks the project, assignee, status and priority before a task is created.
- **Applied machine learning** · [DengueScan Hybrid](https://github.com/CodeCraftRisan/DengueScan_Hybrid) is a research prototype exploring clinical and laboratory data with Python, XGBoost and Streamlit.
