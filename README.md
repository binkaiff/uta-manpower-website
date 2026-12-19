# UTA Manpower Service

A responsive recruitment website for Sri Lankan job seekers and international employers.

[Visit the website](https://www.utamanpower.com/) · [Read the case study](docs/01-Case-Study.pdf) · [Review the wireframes](docs/03-Wireframes.pdf)

![UTA Manpower homepage showing separate Find a Job and Hire Talent actions](docs/assets/home.jpg)

## Project overview

I designed two routes through the homepage. **Find a Job** takes candidates to a searchable vacancy list. **Hire Talent** takes employers to an enquiry form. Visitors can also inspect the agency’s registration, official documents and achievements before getting in touch.

| Area | Details |
| --- | --- |
| Designer and developer | Bin Kaiff |
| Scope | UI/UX design, front-end development, responsive layouts and functional checks |
| Technology | HTML, CSS, JavaScript and SVG |
| Design snapshot | December 2026, About Us release |

## Design and testing documents

| Document | What it covers |
| --- | --- |
| [01 · Case study](docs/01-Case-Study.pdf) | The two audiences, design decisions and implemented screens |
| [02 · UX planning](docs/02-UX-Planning.pdf) | Audience assumptions, information architecture, task flows and proposed usability tests |
| [03 · Wireframes](docs/03-Wireframes.pdf) | Reconstructed desktop and mobile layouts, menu, job search and contact form |
| [04 · Visual system](docs/04-Visual-System.pdf) | Typography, colours, breakpoints and motion behaviour |
| [05 · QA report](docs/05-QA-Report.pdf) | Reproducible browser checks, results, limitations and follow-up work |

## A design decision worth testing

A candidate searching for transport work can narrow the list to Delivery Riders in Qatar. The application continues in an external Google Form. The next design iteration should clarify that handoff and check whether employers outside Sri Lanka can use the enquiry form with their own phone numbers.

## Responsive examples

<img src="docs/assets/mobile.jpg" width="230" alt="Mobile homepage with a floating menu and two actions"> <img src="docs/assets/identity.jpg" width="550" alt="Office photo next to the mission and vision">

## Local preview

From the website repository root, run the following command and open [localhost:8000](http://localhost:8000/).

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

The static site requires no build step. Use test data when checking forms. External application and enquiry delivery require separate verification.

## Verification

In a local Chromium run, six pages were checked at five viewport widths from 320 to 1440 pixels. All 30 combinations fit without horizontal page overflow. The QA report lists the checks performed and the open risks. The wireframes and planning notes were reconstructed from the implementation.
