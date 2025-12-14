import csv
import random

rows = 50  # number of dummy records

names = ["Alice", "Bob", "Charlie", "David", "Eva", "Frank", "Grace", "Helen"]
companies = ["Acme Inc", "Globex", "Initech", "Umbrella", "Soylent", "Stark Industries"]
sources = ["Website", "Referral", "Ads", "Cold Outreach"]
interest_levels = ["Low", "Medium", "High"]
statuses = ["New", "Contacted", "Converted", "Lost"]

with open("dummy_leads.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow([
        "name",
        "email",
        "phone",
        "company",
        "source",
        "budget",
        "interest_level",
        "status"
    ])

    for i in range(rows):
        name = random.choice(names)
        writer.writerow([
            name,
            f"{name.lower()}{i}@example.com",
            f"+1-555-{random.randint(1000,9999)}",
            random.choice(companies),
            random.choice(sources),
            random.randint(1000, 20000),
            random.choice(interest_levels),
            random.choice(statuses),
        ])

print("dummy_leads.csv created successfully")
