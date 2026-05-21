# Hydration by Activity Estimator

An advanced, precision-focused web application designed to calculate exact water and electrolyte intake requirements for endurance athletes. 

## Overview

Proper hydration goes far beyond the "eight glasses a day" rule, especially for high-performing individuals. The Hydration Estimator factors in critical physiological variables and environmental conditions to provide exact, scientifically grounded fluid replacement protocols.

Whether training for an ultramarathon, participating in high-intensity team sports, or exercising in extreme heat, this tool provides actionable, individualized fluid and electrolyte targets.

## Features

- **Personalized Base Hydration:** Calculates a baseline using body weight, height, age, and assigned sex, factoring in total body water percentage variations and body surface area.
- **Dynamic Climate Stress Modeling:** Uses ambient temperature and relative humidity to model environmental strain, computing targeted multipliers for heat responses.
- **Activity & Intensity Modifiers:** Adjusts intake recommendations based not only on duration but also on specific exercise intensity and personal sweat rates.
- **Electrolyte Profiling:** Estimates precise sodium, potassium, and magnesium replacement needs, ensuring proper dose concentration to prevent hyponatremia and mitigate cramping.
- **Protocol Pacing:** Breaks down daily intake requirements into practical hourly pacing guides, along with specific workout fluid targets.
- **Edge-Case Validation:** Form-level constraints ensure all inputs fall within human-compatible ranges to provide accurate protocol guidance.

## Architecture & Technology Stack

The application relies completely on client-side state execution. Calculations happen exclusively in the browser to ensure instantaneous feedback and strict privacy (no data is transmitted to an external server).

- **Framework:** Next.js (App Router, React 18+)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Animations:** Motion (Framer Motion framework)
- **Icons:** Lucide React

## Local State Persistence

Your physiological profile and activity metrics are persisted locally within your browser using `localStorage`. This allows the application to remember your specific details and environmental metrics across sessions without compromising personal privacy.

## Disclaimer

This application is designed as an advisory tool for athletes seeking to optimize their hydration strategy based on established physiological formulas. It is not intended to substitute for professional medical advice. Always consult with a sports nutritionist or physician when altering dietary or hydration regimens, particularly if training in extreme environments.
