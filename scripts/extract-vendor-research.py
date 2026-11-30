"""Read the two canonical data sheets without modifying either workbook."""
import json
import sys

from openpyxl import load_workbook


def read_rows(path, sheet):
    with open(path, "rb") as source:
        workbook = load_workbook(source, read_only=True, data_only=True)
        try:
            return list(workbook[sheet].values)
        finally:
            workbook.close()


def fields(names, values):
    return dict(zip(names.split(), values))


agents_sheet = read_rows(sys.argv[1], "All Agents")
application_sheet = read_rows(sys.argv[2], "Application Map")
if agents_sheet[2][:4] != ("Vendor", "Function", "Sub-process", "Agent / Assistant name"):
    raise ValueError("Unexpected agent catalogue header")
if application_sheet[3][1:4] != ("DOMAIN / CATEGORY", "VENDOR / MANUFACTURER", "PRODUCT / VERSION"):
    raise ValueError("Unexpected application map header")

agents = []
for number, row in enumerate(agents_sheet[3:], 4):
    if not any(row):
        continue
    if not (row[0] and row[1] and row[3]):
        raise ValueError(f"Incomplete agent record at row {number}")
    agents.append(dict(sourceRow=number, **fields(
        "vendor function subprocess name description type product availability basis source", row)))

applications = []
domain = None
vendor = None
for number, row in enumerate(application_sheet[4:], 5):
    if row[1] == "AGENTIC MATURITY LEGEND":
        break
    if row[1] and not any(row[2:]):
        domain = row[1].strip()
        vendor = None
    if row[2] == "Vendor" or not (row[2] or row[3]):
        continue
    vendor = row[2] or vendor
    if not (domain and vendor):
        raise ValueError(f"Incomplete application record at row {number}")
    applications.append(dict(sourceRow=number, domain=domain, **fields(
        "vendor product agents tasks maturity basis", (vendor, *row[3:]))))

if not agents or not applications:
    raise ValueError("Both workbooks must contain source records")
print(json.dumps({"agents": agents, "applications": applications}))
