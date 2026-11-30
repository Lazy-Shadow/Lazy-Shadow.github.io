# Portfolio

Static single-page portfolio for Eidan Poul E. Ramos — full-stack developer, UI/UX designer, mobile app and Discord bot builder. No build step.

## About

I'm Eidan Poul E. Ramos — Co-Founder and CTO at **BlankCO PH Solutions**, a student-led digital solutions team from Barsat East, Baggao, Cagayan. I'm taking up BS Information Technology at Saint Joseph's College of Baggao (2024–2028).

I like owning the whole thing: shaping the interface, wiring the API, designing the data model and making the final experience feel effortless. I work across full-stack web, UI/UX and mobile — React, TypeScript, JavaScript, Java, Flutter, HTML/CSS, databases, Node.js, Express.js and PHP — plus Discord bots when a project needs one.

I care about clean code and the small details. I'd rather ship something that actually works than leave it at tutorial level.

## Email form

The contact form uses EmailJS, loaded locally from `vendor/emailjs.min.js`.

1. Connect an email service in [EmailJS](https://www.emailjs.com/).
2. Create a template using the variables `{{name}}`, `{{email}}`, `{{topic}}` and `{{message}}`, with Reply-To set to `{{email}}`.
3. Put the account's public key, service ID and template ID into `EMAILJS_CONFIG` at the top of `app.js`.

The public key is safe to expose in client-side code. The free plan allows 200 requests per month; once that runs out, sends are dropped until the quota resets.

Protection and fallback:

- A hidden `website` field catches bots — submissions that fill it are ignored.
- `emailjs.init()` throttles one send per minute per browser, so a refresh-spammer can't drain the monthly quota.
- If a send fails, is throttled, or EmailJS is out of requests, a dialog offers the same message as a prefilled `mailto:` link plus a copy button. That path has no quota and always works.
