import os
import matplotlib.pyplot as plt
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ASSETS = os.path.join(ROOT, 'assets')
os.makedirs(ASSETS, exist_ok=True)

# Pilot KPI bar chart
metrics = {
    'Meals Saved': 500,
    'Active Donors': 120,
    'Orders/Month': 320,
}
names = list(metrics.keys())
values = list(metrics.values())

plt.figure(figsize=(8,4.5))
bars = plt.bar(names, values, color=['#2E8B57', '#3CB371', '#6FCF97'])
plt.title('Pilot KPIs (Monthly)')
plt.grid(axis='y', linestyle='--', alpha=0.3)
for bar in bars:
    yval = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2, yval + 5, int(yval), ha='center', va='bottom')
chart1 = os.path.join(ASSETS, 'chart_kpis.png')
plt.tight_layout()
plt.savefig(chart1, dpi=150)
plt.close()

# CO2 savings trend (sample)
months = list(range(1,7))
co2 = [300, 320, 360, 400, 430, 500]  # kg CO2 avoided per month (sample)
plt.figure(figsize=(8,4.5))
plt.plot(months, co2, marker='o', color='#2E8B57')
plt.title('CO2 Saved — 6 Month Trend (kg)')
plt.xlabel('Month')
plt.ylabel('Kg CO2 Saved')
plt.grid(linestyle='--', alpha=0.3)
chart2 = os.path.join(ASSETS, 'chart_co2.png')
plt.tight_layout()
plt.savefig(chart2, dpi=150)
plt.close()

print('Charts generated:', chart1, chart2)
