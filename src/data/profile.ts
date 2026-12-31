export const experiences = [
  {
    role: 'Solution Architect',
    company: 'RegASK',
    period: 'Oct 2025 — Present',
    stack: 'Go · Kubernetes · Knative · Azure · Temporal · Redis · Crossplane',
    bullets: [
      'Redesigned high-traffic services around Knative and event-driven patterns on Kubernetes, increasing throughput by 40% and reducing infrastructure costs by 30%.',
      'Implemented Redis write-behind caching, scaling per-service write throughput from 10K to 100K requests per second while reducing database load.',
      'Building the authorization server connecting the application suite to Claude through MCP, with scoped, per-user access to internal services.',
      'Introduced Temporal durable execution and event orchestration for the AI workflow builder, allowing multi-step agent flows to resume after restarts.',
      'Instrumented all microservices with Grafana Cloud, establishing performance baselines, SLOs, and anomaly alerts.',
      'Built a local service-mesh simulator that reduced high-priority issue resolution time by 20%, and rolled out Backstage to unify the service catalogue, development workflow, and releases.',
      'Led Terraform adoption and consolidated Kafka, database, and supporting infrastructure provisioning under Kubernetes with Crossplane.',
    ],
  },
  {
    role: 'Senior Software Engineer',
    company: 'RegASK',
    period: 'Feb 2024 — Oct 2025',
    stack: 'Go · Node.js · Azure · Okta · SAML · OIDC',
    bullets: [
      'Architected a highly available Azure platform with redundancy and failover across every critical component.',
      'Rewrote memory-bound Node.js services in Go, reducing memory per service from 1.5 GB to 400–500 MB.',
      'Delivered enterprise SSO with Okta across SAML and OIDC, unifying authentication between services.',
      'Introduced Technical Solution Documents and structured code reviews for 5–7 engineers, shortening review cycles and reducing production bugs.',
    ],
  },
  {
    role: 'Senior Software Engineer',
    company: 'PerxTech',
    period: 'Oct 2022 — Sep 2023',
    stack: 'Ruby · Traefik · Kafka · AWS Step Functions · ETL',
    bullets: [
      'Architected Ruby services sustaining 10K requests per second at peak without additional infrastructure.',
      'Built a banking-data ETL pipeline, reducing import time from 5 hours to 15 minutes per GB and lowering cloud transfer spend.',
      'Built an API gateway with Traefik for centralized routing, load balancing, and access control.',
      'Led a cross-functional team of five engineers and orchestrated Kafka event workflows with AWS Step Functions.',
    ],
  },
  {
    role: 'Backend Engineer (Consultant)',
    company: 'ProductPine',
    period: 'Jan 2022 — Dec 2022',
    stack: 'Shopify · E-commerce · Webhooks · Data Pipelines',
    bullets: [
      'Designed the backend pipeline integrating Shopify with the e-commerce application and built a reconciliation service to detect and correct data drift.',
      'Made two-way sync idempotent, deduplicating webhook deliveries so retries and concurrent updates could not create duplicate orders.',
      'Owned core e-commerce domain services, deployments, and pipeline monitoring to catch sync failures before they reached customers.',
    ],
  },
  {
    role: 'Full Stack Software Engineer',
    company: 'Oivan',
    period: 'Apr 2021 — Oct 2022',
    stack: 'Angular · Go · Ruby · gRPC',
    bullets: [
      'Led a frontend team of 2–3 engineers on a Saudi real estate platform and documented its critical microservice flows.',
      'Optimized complex queries, reducing request latency from 3 seconds to 500 ms, and introduced gRPC for internal service communication.',
      'Raised code quality across Angular, Go, and Ruby through structured testing and review.',
    ],
  },
  {
    role: 'Full Stack Software Engineer',
    company: 'Nucleus Studio',
    period: 'Aug 2020 — Apr 2021',
    stack: 'React Native · NestJS · WebRTC · Firebase · GCP · AWS · Stripe',
    bullets: [
      'Built hybrid mobile applications with React Native and NestJS, including livestream and video call features over WebRTC.',
      'Integrated Firebase, GCP, and AWS services, and implemented Stripe payment processing.',
    ],
  },
  {
    role: 'Platform Developer',
    company: 'Aleph Labs',
    period: 'Jan 2018 — Jan 2020',
    stack: 'Frontend Components · SDK · Microservices · Authentication APIs',
    bullets: [
      'Built reusable frontend components and a microservices SDK adopted across multiple product teams.',
      'Designed and implemented authentication APIs, strengthening platform security.',
    ],
  },
];

export const skills = [
  ['code', 'Languages', 'Go, Ruby, TypeScript, JavaScript'],
  ['cloud', 'Cloud & Infrastructure', 'Azure, AWS, GCP, Kubernetes, Knative, Crossplane, Terraform'],
  ['layers', 'Architecture', 'Microservices, Event-driven Architecture, Temporal, API Design, gRPC, Data Pipelines'],
  ['server', 'Platform & Operations', 'Kafka, Redis, Traefik, Backstage, DevOps'],
  ['activity', 'Observability', 'Grafana Cloud, Performance Baselines, SLOs, Anomaly Alerts'],
  ['shield', 'Security', 'SSO, Okta, SAML, OIDC, Scoped MCP Access'],
];

export const results = [
  { metric: 'Writes per service', source: 'RegASK, Redis write-behind', before: '10K rps', after: '100K rps' },
  { metric: 'Bank import per GB', source: 'PerxTech, ETL pipeline', before: '5 h', after: '15 min' },
  { metric: 'Key page results', source: 'Sakani, query tuning', before: '3 s', after: '500 ms' },
  { metric: 'Memory per service', source: 'RegASK, Go rewrite', before: '1.5 GB', after: '400–500 MB' },
];

type Project = {
  sticker: string;
  name: string;
  company?: string;
  href: string;
  title: string;
  overview: string;
  contribution: string;
  team?: string;
  before?: string;
  after?: string;
};

export const projects: Project[] = [
  {
    sticker: 'muoi',
    name: 'Muỗi',
    href: 'https://muoi.app',
    title: 'Keyboard launcher for Mac',
    overview: 'An open-source Raycast alternative for Mac, built with Blood. Find a file, fix a sentence, get back to work.',
    contribution: 'I design it, build it and draw the band. It has five themes, and each one comes with its own punk mosquito.',
  },
  {
    sticker: 'regask',
    name: 'RegASK',
    company: 'RegASK',
    href: 'https://regask.com',
    title: 'Regulatory intelligence',
    overview: 'Regulatory teams use RegASK to track changing rules, assess which products are affected and coordinate their response.',
    contribution: 'I designed the workflow engine so interrupted research jobs can resume from the last completed step. I also rewrote memory-heavy services in Go, cutting memory use from 1.5 GB to 400–500 MB per service.',
    team: 'I led design and code reviews for 5–7 engineers.',
    before: 'Interrupted. Starts over from step 1.',
    after: 'Interrupted. Resumes where it stopped.',
  },
  {
    sticker: 'perx',
    name: 'PerxTech',
    company: 'PerxTech',
    href: 'https://perxtech.com',
    title: 'Customer loyalty for banks',
    overview: 'Perx helps banks run loyalty campaigns that reward customers for actions such as using a card. Banks need to import customer data before they can run those campaigns.',
    contribution: 'I rebuilt the import pipeline, cutting processing time from about five hours to 15 minutes per GB. I also built the API gateway that routes requests and controls access to services.',
    team: 'I led a cross-functional team of 5 engineers.',
    before: 'About 5 h per GB',
    after: '15 min per GB',
  },
  {
    sticker: 'sakani',
    name: 'Sakani',
    company: 'Oivan',
    href: 'https://oivan.com/our-work/nhci-sakani-platform/',
    title: 'Housing services in Saudi Arabia',
    overview: 'Sakani helps households explore housing options and apply for government housing support online.',
    contribution: 'I tuned database queries so key pages returned results in about 500 ms instead of three seconds. I also introduced gRPC for internal calls and documented how requests move between services.',
    team: 'I led the frontend team of 2–3 engineers.',
    before: 'About 3 s per page',
    after: 'About 500 ms per page',
  },
  {
    sticker: 'komi',
    name: 'Komi',
    company: 'Nucleus Studio',
    href: 'https://komi.io/',
    title: 'A mobile platform for creators',
    overview: 'KOMI helps creators reach their audience and work with brands. I worked on the mobile experience, where creators could talk to viewers live.',
    contribution: 'I built livestreams and video calls with WebRTC, developed the mobile app and backend services, and integrated Stripe for payments.',
  },
  {
    sticker: 'uob',
    name: 'UOB Bank',
    company: 'Aleph Labs',
    href: 'https://www.uobgroup.com/',
    title: 'Shared infrastructure for digital banking',
    overview: 'At Aleph Labs, I worked on a platform that gave UOB product teams a common way to sign customers in and connect banking apps to backend services.',
    contribution: 'I implemented authentication APIs and built an SDK for connecting to microservices. Multiple product teams adopted the interface components I built instead of recreating them for each app.',
  },
  {
    sticker: 'pine',
    name: 'ProductPine',
    company: 'ProductPine',
    href: 'https://productpine.com/en-NL',
    title: 'Storefront and order sync',
    overview: 'Productpine is an online marketplace for home goods. Its operations team needed Shopify and the storefront to agree on orders, even when an update arrived twice.',
    contribution: 'I made the two-way sync safe to retry so duplicate notifications no longer created duplicate orders. I also built a service that detects and fixes mismatched records automatically.',
    before: 'Two deliveries, two orders.',
    after: 'Two deliveries, one order.',
  },
];

export const links = [
  { icon: 'mail', label: 'Email', href: 'mailto:huynguyennbk@gmail.com' },
  { icon: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/louishuyng/' },
  { icon: 'github', label: 'GitHub', href: 'https://github.com/louishuyng' },
  { icon: 'award', label: 'Claude Code in Action', href: 'https://verify.skilljar.com/c/jfnifed5mprf' },
  { icon: 'award', label: 'Certificates', href: 'https://www.credly.com/users/nguyen-louis/badges#credly' },
] as const;
