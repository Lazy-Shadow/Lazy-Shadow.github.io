# Portfolio

Static single-page portfolio for Eidan Poul E. Ramos — full-stack developer, UI/UX designer, mobile app and Discord bot builder. No build step.

## About

I'm Eidan Poul E. Ramos — Co-Founder and CTO at **BlankCO PH Solutions**, a student-led digital solutions team from Barsat East, Baggao, Cagayan. I'm taking up BS Information Technology at Saint Joseph's College of Baggao (2024–2028).

I like owning the whole thing: shaping the interface, wiring the API, designing the data model and making the final experience feel effortless. I work across full-stack web, UI/UX and mobile — React, TypeScript, JavaScript, Java, Flutter, HTML/CSS, databases, Node.js, Express.js and PHP — plus Discord bots when a project needs one.

I care about clean code and the small details. I'd rather ship something that actually works than leave it at tutorial level.

## Email form

The contact form uses EmailJS, loaded locally from `vendor/emailjs.min.js`.

1. Create a free [EmailJS](https://www.emailjs.com/) account and connect your email service.
2. Create an email template using the variables `{{name}}`, `{{email}}`, `{{topic}}`, `{{message}}` and `{{subject}}`.
3. Open `app.js` and replace the placeholders in `EMAILJS_CONFIG` with your public key, service ID and template ID.

Until those values are set, the form shows a short message instead of pretending to send.
