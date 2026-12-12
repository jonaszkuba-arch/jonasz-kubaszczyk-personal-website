// Everything the page says about Jonasz lives here, taken from his CV and his CV website.
// Each role lists every responsibility from the CV, word for word and in the CV's order.
import type { ComponentType } from "react";
import {
  UmbracoIcon,
  SitecoreIcon,
  DrupalIcon,
  ContentfulIcon,
  WordPressIcon,
  MagentoIcon,
  DatoCmsIcon,
  SapIcon,
  AdobeIcon,
} from "./cms-icons";
import { EllipsisIcon } from "./icons";

import cocomoreLogo from "../assets/logos/cocomore.png";
import polestarLogo from "../assets/logos/polestar.png";
import amwayLogo from "../assets/logos/amway.png";
import pooleBayLogo from "../assets/logos/poolebay.png";
import cotyLogo from "../assets/logos/coty.png";
import patLogo from "../assets/logos/pat.png";

export const NAME = "Jonasz Kubaszczyk";
export const ROLE_LINE = "Content Manager & CMS Specialist";
export const INTRO = "I keep content structured, accurate and live across enterprise and headless platforms.";

export const EMAIL = "jonaszkuba@gmail.com";
export const PHONE = "+48 795 356 678";
export const PHONE_HREF = "tel:+48795356678";
export const LINKEDIN = "https://linkedin.com/in/jonas-kubaszczyk";
export const CLASSIC_SITE = "https://jonasz-kubaszczyk.netlify.app/";
export const CLASSIC_EXPERIENCE = "https://jonasz-kubaszczyk.netlify.app/#experience";
export const LANGUAGES = "Polish (native), English (professional working)";
export const CV_FILE_NAME = "Jonasz_Kubaszczyk_-_CV.pdf";

export const STATEMENT =
  "As a dedicated Content Manager & CMS Specialist, I bring years of hands-on experience optimizing digital platforms and streamlining content workflows. My expertise spans across major content management systems, enabling businesses to deliver exceptional digital experiences while maximizing operational efficiency.";

export const WHAT_I_DO = {
  title: "What I do",
  text: "I specialize in transforming how organizations manage their digital content. From e-commerce platforms to enterprise content systems, I design and implement solutions that reduce complexity, improve performance, and empower teams to work more effectively.",
};
export const MY_APPROACH = {
  title: "My approach",
  text: "Every project begins with understanding your unique challenges and goals. I believe in creating scalable, user-friendly solutions that not only meet immediate needs but also adapt and grow with your business. My focus is always on delivering measurable improvements in efficiency, performance, and user experience.",
};

// ---------------------------------------------------------------------------------------------------------
// Employers

export type Company = { name: string; url?: string; logo?: string };
export const companies = {
  cocomore: { name: "Cocomore AG", url: "https://www.cocomore.com/", logo: cocomoreLogo },
  polestar: { name: "Polestar", url: "https://www.polestar.com/global/", logo: polestarLogo },
  amway: { name: "Amway Europe", url: "https://www.amway.com/", logo: amwayLogo },
  pooleBay: { name: "Poole Bay Holdings Ltd", url: "https://www.poolebayholdings.co.uk/", logo: pooleBayLogo },
  coty: { name: "Coty", url: "https://www.coty.com/", logo: cotyLogo },
  pat: { name: "Pets As Therapy", url: "https://www.petsastherapy.org/", logo: patLogo },
  helloBrave: { name: "Hello Brave" }, // no website or logo: the company no longer exists
} satisfies Record<string, Company>;
export type CompanyId = keyof typeof companies;

// ---------------------------------------------------------------------------------------------------------
// Career, oldest first (the CV lists it newest first)

export type Role = {
  id: string;
  company: CompanyId;
  title: string;
  location: string;
  start: number;
  period: string;
  duties: string[];
  platforms: string[];
};

export const roles: Role[] = [
  {
    id: "pat",
    company: "pat",
    title: "Office and E-commerce Administrator",
    location: "Saunderton, United Kingdom",
    start: 2016,
    period: "Mar 2016 – Mar 2018",
    duties: [
      "Full management of the Online Shop (E-Commerce, WordPress, Shopify)",
      "Managed creation of a new website and online shop platform (WordPress, Shopify)",
      "Responsible for the creation of Fundraising Guide",
      "Responsible for the setup of products and ranges (creating artworks and descriptions for merchandise)",
      "Updating Charity and Online Shop websites (WordPress)",
      "Involvement in Salesforce implementation",
      "Working closely with Social Media Team on content creation and various marketing projects",
      "Managed stock levels and merchandise orders",
      "Liaising with suppliers",
      "Dealing with Applications, Subscriptions, Renewals, Donations, Merchandising",
      "Providing customer service to the volunteering community, supporters and business partners through phone and emails",
      "Liaising with volunteer community (Volunteers, Voluntary Area Coordinators, Establishments, Assessors, Supporters) via phone, email, face to face",
      "Involvement in the entire end to end Volunteer Community registration process",
    ],
    platforms: ["WordPress", "Shopify", "Salesforce"],
  },
  {
    id: "coty",
    company: "coty",
    title: "Market Initiative Leader",
    location: "Bournemouth, United Kingdom",
    start: 2018,
    period: "Apr 2018 – Nov 2018",
    duties: [
      "Responsible for market readiness and execution for New Product Development and promotions",
      "Supporting perfect store execution, whilst minimizing waste and driving improvements to overall cost & cash",
      "Primary market contact who partners collaboratively with the initiative operations leaders, supply chain, customization operations and market functions to ensure perfect execution on NPD",
    ],
    platforms: [],
  },
  {
    id: "hello-brave",
    company: "helloBrave",
    title: "Digital Support Technician",
    location: "Bournemouth, United Kingdom",
    start: 2018,
    period: "Nov 2018 – Jun 2019",
    duties: [
      "Involved with the configuration of Magento, Shopify and WordPress projects",
      "Monitoring the support helpdesk and trying to resolve issues regarding website and e-stores management",
      "1st line of support for clients",
      "Management of ‘Team work’ project management suite, ensuring all relevant tasks are distributed through the team and regular updates are reported against these",
      "Involved in all aspects of administration involved with the on-boarding for new projects and clients",
    ],
    platforms: ["Magento", "Shopify", "WordPress"],
  },
  {
    id: "poole-bay",
    company: "pooleBay",
    title: "Online Marketing Executive",
    location: "Poole, United Kingdom",
    start: 2019,
    period: "Jun 2019 – Sep 2020",
    duties: [
      "Built and customized eCommerce content in Magento CMS, ensuring effective merchandising",
      "Created and processed product and category content for import into Magento",
      "Managed product databases, ensuring accurate descriptions and updates",
      "Edited and updated product images to maintain consistency across online stores",
      "Implemented pricing strategies and conducted competitor analysis",
      "Developed performance reports to track product success and website engagement",
      "Assisted Online Trading and Web Development teams with custom product features",
      "Configured and proofed email marketing campaigns in Dotdigital",
    ],
    platforms: ["Magento", "Dotdigital"],
  },
  {
    id: "amway",
    company: "amway",
    title: "Digital Project Leader",
    location: "Cracow, Poland",
    start: 2020,
    period: "Oct 2020 – Nov 2021",
    duties: [
      "Led the content strategy for web platforms, ensuring consistency and accuracy",
      "Managed product, brand, and sales content lifecycle across multiple CMS platforms",
      "Coordinated the creation and development of new web templates with digital agencies",
      "Worked with regional e-Business and IT teams to implement new functionalities",
      "Oversaw content localization, ensuring alignment with European market standards",
      "Conducted website audits, developing structured plans for content improvements",
      "Provided support for Hybris CMS, handling content migration and asset management",
    ],
    platforms: ["Hybris"],
  },
  {
    id: "cocomore-publisher",
    company: "cocomore",
    title: "Web Publisher",
    location: "Frankfurt, Germany",
    start: 2021,
    period: "Dec 2021 – Apr 2023",
    duties: [
      "Created and managed web content within Sitecore, Magento 2, and Umbraco",
      "Designed and modified digital assets using Adobe Photoshop to meet branding standards",
      "Configured and prepared newsletters in Mapp, ensuring effective content distribution",
      "Managed product launches, optimizing site content for enhanced conversions",
      "Built SEO-optimized landing pages, improving search rankings and engagement",
      "Performed regular content updates, maintaining an up-to-date and engaging website",
      "Conducted QA testing to ensure site functionality and content accuracy",
      "Implemented on-page SEO improvements to boost website visibility",
    ],
    platforms: ["Sitecore", "Magento 2", "Umbraco", "Mapp"],
  },
  {
    id: "polestar",
    company: "polestar",
    title: "Web Editor",
    location: "Gothenburg, Sweden",
    start: 2023,
    period: "Apr 2023 – Mar 2024",
    duties: [
      "Managed and optimized headless CMS (DatoCMS) for streamlined content workflows",
      "Planned and executed content publishing strategies across multiple digital platforms",
      "Provided CMS guidance to the design team, ensuring effective content structuring",
      "Led CMS improvement initiatives, identifying opportunities to enhance functionality",
      "Oversaw daily content maintenance, ensuring alignment with business objectives",
      "Assisted global teams with market adaptations, translations, and content localization",
      "Supported the creation of landing pages and campaign pages on Polestar.com",
    ],
    platforms: ["DatoCMS"],
  },
  {
    id: "cocomore-manager",
    company: "cocomore",
    title: "Content Manager",
    location: "Frankfurt, Germany",
    start: 2024,
    period: "Apr 2024 – Present",
    duties: [
      "Managed web content across Umbraco, Sitecore, Contentful, Drupal ensuring seamless content updates and accuracy for global clients",
      "Design and creation of newsletters (HTML)",
      "Digital asset management (Adobe Photoshop)",
      "Preparation of digital assets for integration into websites and newsletters",
      "Launching products and creating campaigns from the technical side",
      "Coordination of new product launches",
      "Development and optimisation of landing pages for marketing campaigns",
      "Conducting regular website updates to keep content current and accurate",
      "Creation and integration of interactive videos to enhance user engagement (Adobe Captivate)",
      "Maintained ongoing client communication, ensuring projects met content strategy goals",
      "Developed and refined QA processes to maintain high content accuracy and functionality",
      "Provided onboarding and support for new producing team members",
    ],
    platforms: ["Umbraco", "Sitecore", "Contentful", "Drupal"],
  },
];

// ---------------------------------------------------------------------------------------------------------
// Platforms, with the employers whose duties in the CV name them

export type Platform = {
  name: string;
  kind: string;
  icon: ComponentType<{ className?: string }>;
  color: string;
  darkColor?: string;
  usedAt: CompanyId[];
};

export const platforms: Platform[] = [
  { name: "Umbraco", kind: "Open-source .NET CMS", icon: UmbracoIcon, color: "#3544B1", darkColor: "#7A88F0", usedAt: ["cocomore"] },
  { name: "Sitecore", kind: "Enterprise digital experience platform", icon: SitecoreIcon, color: "#EB1F1F", usedAt: ["cocomore"] },
  { name: "Drupal", kind: "Open-source CMS", icon: DrupalIcon, color: "#0678BE", usedAt: ["cocomore"] },
  { name: "Contentful", kind: "Headless CMS", icon: ContentfulIcon, color: "#2478CC", usedAt: ["cocomore"] },
  { name: "WordPress", kind: "Open-source CMS", icon: WordPressIcon, color: "#21759B", usedAt: ["pat", "helloBrave"] },
  { name: "Magento", kind: "E-commerce platform", icon: MagentoIcon, color: "#EE672F", usedAt: ["cocomore", "pooleBay", "helloBrave"] },
  { name: "DatoCMS", kind: "Headless CMS", icon: DatoCmsIcon, color: "#FF7751", usedAt: ["polestar"] },
  { name: "Hybris", kind: "SAP Commerce Cloud, formerly Hybris", icon: SapIcon, color: "#0FAAFF", usedAt: ["amway"] },
  {
    name: "Adobe Experience Manager",
    kind: "Enterprise content management",
    icon: AdobeIcon,
    color: "#FA0F00",
    usedAt: [],
  },
  {
    name: "And more",
    kind: "Shopify, Salesforce, and the newsletter tools Mapp and Dotdigital",
    icon: EllipsisIcon,
    color: "#2B35FF",
    darkColor: "#8A92FF",
    usedAt: [],
  },
];

// ---------------------------------------------------------------------------------------------------------
// Certifications and courses

export type Cert = {
  title: string;
  issuer: string;
  date: string;
  credentialId: string | null;
  url: string | null;
  logo: "google" | "coursera" | "apmg";
};

export const certs: Cert[] = [
  {
    title: "Certificate - AI in business development",
    issuer: "Google",
    date: "Sep 2025",
    credentialId: "2c752151-08e4-40a0-84b3-03ac8e348c71",
    url: "https://cdn.umiejetnoscijutra.pl/certificates/2c752151-08e4-40a0-84b3-03ac8e348c71",
    logo: "google",
  },
  {
    title: "Google SEO Fundamentals",
    issuer: "Coursera",
    date: "Nov 2022",
    credentialId: "DUC9WEDW5KWJ",
    url: "https://www.coursera.org/account/accomplishments/certificate/DUC9WEDW5KWJ",
    logo: "coursera",
  },
  {
    title: "Foundations of Project Management",
    issuer: "Coursera",
    date: "May 2021",
    credentialId: "3FHN4G7223D3",
    url: "https://www.coursera.org/account/accomplishments/certificate/3FHN4G7223D3",
    logo: "coursera",
  },
  {
    title: "AgilePM® Foundation",
    issuer: "APMG International",
    date: "May 2021",
    credentialId: null,
    url: "https://www.credly.com/badges/4f540931-4cb7-44af-84a2-bcb16f709c27/linked_in_profile",
    logo: "apmg",
  },
  {
    title: "The Fundamentals of Digital Marketing",
    issuer: "Google",
    date: "Apr 2018",
    credentialId: "Q3S ZM5 NTZ",
    url: null,
    logo: "google",
  },
];

export const courses = [
  { title: "Creating Digital Content Workshop", category: "Content Creation" },
  { title: "Foundations of Project Management", category: "Project Management" },
  { title: "Google Analytics for Beginners", category: "Analytics" },
  { title: "IBM Marketing Matters Series – Basics of Brand Marketing", category: "Marketing" },
  { title: "Project Management PRINCE2® FOUNDATION", category: "Project Management" },
  { title: "UI Design - Career Foundry", category: "Design" },
];
