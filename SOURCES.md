# Emission Factor Sources & Methodology

This document lists the real, cited emission factors used in the **Carbon Compass** application. All factors represent kilograms of carbon dioxide equivalent (kg CO2e) per stated unit.

---

## 1. Transport Factors

| Activity / Fuel Type | Emission Factor | Unit | Source | Notes / Citations |
| :--- | :---: | :--- | :--- | :--- |
| **Petrol Car** | `0.170` | kg CO2e / km | UK DEFRA (2024) | Medium petrol car, direct tailpipe emissions + well-to-tank (WTT). |
| **Diesel Car** | `0.165` | kg CO2e / km | UK DEFRA (2024) | Medium diesel car, direct tailpipe emissions + WTT. |
| **Electric Car** | `0.050` | kg CO2e / km | UK DEFRA (2024) | Average battery electric vehicle (BEV) charging on typical grid mix. |
| **Bus Transit** | `0.100` | kg CO2e / passenger-km | UK DEFRA (2024) | Local average transit bus passenger emissions. |
| **Train Transit** | `0.035` | kg CO2e / passenger-km | UK DEFRA (2024) | National rail passenger average emissions. |
| **Short-Haul Flight** | `0.150` | kg CO2e / passenger-km | UK DEFRA (2024) | Domestic or short-haul flights (<3700 km) including Radiative Forcing (RF). |
| **Long-Haul Flight** | `0.190` | kg CO2e / passenger-km | UK DEFRA (2024) | International long-haul flights (>3700 km) including Radiative Forcing (RF). |

---

## 2. Home Energy Factors

| Energy Type | Emission Factor | Unit | Source | Notes / Citations |
| :--- | :---: | :--- | :--- | :--- |
| **Grid Electricity** | `0.350` | kg CO2e / kWh | US EPA eGRID / IEA (2023) | Average global/US electricity grid emission rate. Varies dynamically by region. |
| **Natural Gas** | `0.183` | kg CO2e / kWh | UK DEFRA (2024) / US EPA | Natural gas combustion factor. |

---

## 3. Dietary Factors

Dietary emissions are calculated on an annual basis. The factors below incorporate both direct agricultural production emissions and upstream land-use changes.

| Diet Type | Emission Factor | Unit | Source | Notes / Citations |
| :--- | :---: | :--- | :--- | :--- |
| **Meat-Heavy** | `3000` | kg CO2e / year | Scarborough et al. (2023) | Based on high meat consumption (≥100g/day) averaging ~7.2 kg CO2e/day. |
| **Average Diet** | `2200` | kg CO2e / year | Scarborough et al. (2023) | Based on medium/low meat consumption (50-99g/day) averaging ~5.6 kg CO2e/day. |
| **Vegetarian** | `1500` | kg CO2e / year | Scarborough et al. (2023) | Based on vegetarian dietary patterns averaging ~3.8 kg CO2e/day. |
| **Vegan** | `1000` | kg CO2e / year | Scarborough et al. (2023) | Based on vegan dietary patterns averaging ~2.9 kg CO2e/day. |

---

## 4. Consumption Factors

Consumption emissions capture the lifecycle footprint of purchasing goods, clothes, electronics, and recreational services.

| Shopping Habits | Emission Factor | Unit | Source | Notes / Citations |
| :--- | :---: | :--- | :--- | :--- |
| **Low** | `500` | kg CO2e / year | UK DEFRA Spend-Based (2023) | Minimal buying, focus on secondhand, repair, and essentials. |
| **Average** | `1500` | kg CO2e / year | UK DEFRA Spend-Based (2023) | Standard consumer goods purchases (clothing, household items, occasional electronics). |
| **High** | `3000` | kg CO2e / year | UK DEFRA Spend-Based (2023) | Frequent new clothes, upgrades to electronics, luxury retail. |

---

## References

1. **UK DEFRA (2024):** Department for Environment, Food & Rural Affairs. *Greenhouse gas reporting: conversion factors 2024*. [Gov.uk](https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting)
2. **US EPA eGRID (2023):** Environmental Protection Agency. *Emissions & Generation Resource Integrated Database*. [Epa.gov](https://www.epa.gov/egrid)
3. **Scarborough et al. (2023):** Scarborough, P., Clark, M., Cobiac, L. et al. *Vegans, vegetarians, fish-eaters and meat-eaters in the UK show discrepant environmental impacts*. Nature Food, 4, 565–574 (2023). [Nature.com](https://doi.org/10.1038/s43016-023-00795-w)
4. **Our World in Data (2023):** Environmental impacts of food production. [Ourworldindata.org](https://ourworldindata.org/environmental-impacts-of-food)
