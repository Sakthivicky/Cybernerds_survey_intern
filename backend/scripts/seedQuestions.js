require('dotenv').config();
const mongoose = require('mongoose');
const Question = require('../models/Question');

const sampleQuestions = [
    {
    questionId: "network-1",
    question: "What is the goal of the assessment?",
    description: "Describe the primary objectives you want to achieve with this network assessment.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Network"],
    validation: { required: true },
    category: "Network",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "network-2",
    question: "Is the test to be conducted onsite or offsite?",
    description: "Specify whether the assessment testing will be done onsite, offsite, or both.",
    questionType: "radio",
    options: [
      { label: "Onsite", value: "Unsite" },
      { label: "Offsite", value: "Offsite" },
      { label: "Both", value: "Both" }
    ],
    focusAreas: ["Network"],
    validation: { required: true },
    category: "Network",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "network-3",
    question: "Number of external IP addresses",
    description: "Select the total number of external IP addresses associated with your organization.",
    questionType: "select",
    options: [
      { label: "1–5", value: "1-5" },
      { label: "6–20", value: "6-20" },
      { label: "21–50", value: "21-50" },
      { label: "More than 50", value: "More than 50" }
    ],
    focusAreas: ["Network"],
    validation: { required: true },
    category: "Network",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "network-4",
    question: "Number of internal IPs (total endpoints)",
    description: "Select the total number of internal IP addresses or endpoints within your network.",
    questionType: "select",
    options: [
      { label: "1–50", value: "1-50" },
      { label: "51–200", value: "51-200" },
      { label: "201–500", value: "201-500" },
      { label: "More than 500", value: "More than 500" }
    ],
    focusAreas: ["Network"],
    validation: { required: true },
    category: "Network",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "network-5",
    question: "Number of workstations",
    description: "Select the count of workstations included in the assessment.",
    questionType: "select",
    options: [
      { label: "1–50", value: "1-50" },
      { label: "51–200", value: "51-200" },
      { label: "201–500", value: "201-500" },
      { label: "More than 500", value: "More than 500" }
    ],
    focusAreas: ["Network"],
    validation: { required: true },
    category: "Network",
    priority: 1,
    displayOrder: 5
  },
  {
    questionId: "network-6",
    question: "Network devices in scope",
    description: "Select the types of network devices included (firewalls, switches, routers, etc.).",
    questionType: "checkbox",
    options: [
      { label: "Firewalls", value: "Firewalls" },
      { label: "Switches", value: "Switches" },
      { label: "Routers", value: "Routers" },
      { label: "Load Balancers", value: "Load Balancers" },
      { label: "Other", value: "Other" }
    ],
    focusAreas: ["Network"],
    validation: { required: true },
    category: "Network",
    priority: 1,
    displayOrder: 6
  },
  {
    questionId: "network-7",
    question: "Number of wireless access points",
    description: "Select the number of wireless access points present in your network.",
    questionType: "select",
    options: [
      { label: "None", value: "0" },
      { label: "1–5", value: "1-5" },
      { label: "6–20", value: "6-20" },
      { label: "More than 20", value: "More than 20" }
    ],
    focusAreas: ["Network"],
    validation: { required: true },
    category: "Network",
    priority: 1,
    displayOrder: 7
  },
  {
    questionId: "network-8",
    question: "Other network devices",
    description: "Mention any other network devices such as printers, VOIP phones, or CCTV cameras.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Network"],
    validation: { required: true },
    category: "Network",
    priority: 1,
    displayOrder: 8
  },
    {
    questionId: "cloud-1",
    question: "What is the purpose of the security audit?",
    description: "Describe the objective of conducting this cloud security audit.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "cloud-2",
    question: "What type of service are you using on the cloud?",
    description: "Select the cloud service model in use.",
    questionType: "select",
    options: [
      { label: "SaaS", value: "SaaS" },
      { label: "PaaS", value: "PaaS" },
      { label: "IaaS", value: "IaaS" }
    ],
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "cloud-3",
    question: "Who is the cloud service provider?",
    description: "Select the cloud service provider used.",
    questionType: "select",
    options: [
      { label: "AWS", value: "AWS" },
      { label: "Azure", value: "Azure" },
      { label: "Google Cloud Platform", value: "GCP" },
      { label: "Other", value: "Other" }
    ],
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "cloud-4",
    question: "Number of cloud accounts or subscriptions",
    description: "Specify how many cloud accounts or subscriptions are in scope.",
    questionType: "select",
    options: [
      { label: "1", value: "1" },
      { label: "2–5", value: "2-5" },
      { label: "6–10", value: "6-10" },
      { label: "More than 10", value: "More than 10" }
    ],
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "cloud-5",
    question: "Is it a multi-cloud architecture?",
    description: "Indicate whether multiple cloud providers are used.",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 5
  },
  {
    questionId: "cloud-6",
    question: "Number of IAM / AD users in the cloud account",
    description: "Select the approximate number of IAM or AD users.",
    questionType: "select",
    options: [
      { label: "1–25", value: "1-25" },
      { label: "26–100", value: "26-100" },
      { label: "101–500", value: "101-500" },
      { label: "More than 500", value: "More than 500" }
    ],
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 6
  },
  {
    questionId: "cloud-7",
    question: "What operating systems are used?",
    description: "Select the operating systems deployed in the cloud environment.",
    questionType: "checkbox",
    options: [
      { label: "Linux", value: "Linux" },
      { label: "Windows", value: "Windows" },
      { label: "Unix", value: "Unix" },
      { label: "Other", value: "Other" }
    ],
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 7
  },
  {
    questionId: "cloud-8",
    question: "How many public-facing applications?",
    description: "Select the approximate number of public-facing applications.",
    questionType: "select",
    options: [
      { label: "None", value: "0" },
      { label: "1–5", value: "1-5" },
      { label: "6–15", value: "6-15" },
      { label: "More than 15", value: "More than 15" }
    ],
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 8
  },
  {
    questionId: "cloud-9",
    question: "Is your application containerized?",
    description: "Indicate whether containers are used in the cloud environment.",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 9
  },
  {
    questionId: "cloud-10",
    question: "What cloud services are used?",
    description: "List or select the major cloud services in use.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 10
  },
  {
    questionId: "cloud-11",
    question: "What type of database are you using?",
    description: "Select the database technologies used.",
    questionType: "checkbox",
    options: [
      { label: "RDS / Managed SQL", value: "RDS / Managed SQL" },
      { label: "NoSQL", value: "NoSQL" },
      { label: "Data Warehouse", value: "Data Warehouse" },
      { label: "Self-hosted Database", value: "Self-hosted Database" }
    ],
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 11
  },
  {
    questionId: "cloud-12",
    question: "How do you build, package, and deploy your application?",
    description: "Describe the CI/CD and deployment process.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 12
  },
  {
    questionId: "cloud-13",
    question: "What cloud regions are used to deploy resources?",
    description: "List the regions where cloud resources are deployed.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 13
  },
  {
    questionId: "cloud-14",
    question: "What security standards are followed?",
    description: "Specify any security standards or frameworks followed.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 14
  },
  {
    questionId: "cloud-15",
    question: "Do you have an architecture diagram for the cloud environment?",
    description: "Indicate whether an architecture diagram is available.",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 15
  },
  {
    questionId: "cloud-16",
    question: "Any other additional details to share",
    description: "Provide any additional information relevant to the cloud security audit.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Cloud"],
    validation: { required: false },
    category: "Cloud",
    priority: 1,
    displayOrder: 16
  },
  {
    questionId: "cloud-17",
    question: "Any compliance requirements to adhere to?",
    description: "Select the compliance standards your cloud environment must follow.",
    questionType: "checkbox",
    options: [
      { label: "HIPAA", value: "HIPAA" },
      { label: "PCI DSS", value: "PCI DSS" },
      { label: "NIST", value: "NIST" },
      { label: "ISO 27001", value: "ISO 27001" },
      { label: "SOC 2", value: "SOC 2" },
      { label: "GDPR", value: "GDPR" },
      { label: "Other", value: "Other" }
    ],
    focusAreas: ["Cloud"],
    validation: { required: true },
    category: "Cloud",
    priority: 1,
    displayOrder: 17
  },
    {
    questionId: "webapp-1",
    question: "Description of the Application",
    description: "Describe the purpose and functionality of the web application.",
    questionType: "textarea",
    options: null,
    focusAreas: ["WebApp"],
    validation: { required: true },
    category: "WebApp",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "webapp-2",
    question: "Web Application Name & URL",
    description: "Provide the name and URL of the web application.",
    questionType: "url",
    options: null,
    focusAreas: ["WebApp"],
    validation: { required: true },
    category: "WebApp",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "webapp-3",
    question: "How should the web application testing be conducted?",
    description: "Specify the type of testing: with credentials, without credentials, or both.",
    questionType: "radio",
    options: [
      { label: "With credentials (Grey box)", value: "With credentials (Grey box)" },
      { label: "Without credentials (Black box)", value: "Without credentials (Black box)" },
      { label: "Both Grey box and Black box", value: "Both Grey box and Black box" }
    ],
    focusAreas: ["WebApp"],
    validation: { required: true },
    category: "WebApp",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "webapp-4",
    question: "Number of user roles or authorization levels",
    description: "Examples: Administrator, Normal User, Privileged User.",
    questionType: "select",
    options: [
      { label: "Single role", value: "Single role" },
      { label: "Two roles", value: "Two roles" },
      { label: "Three roles", value: "Three roles" },
      { label: "More than three roles", value: "More than three roles" }
    ],
    focusAreas: ["WebApp"],
    validation: { required: true },
    category: "WebApp",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "webapp-5",
    question: "Total number of input forms (Approximate)",
    description: "Estimate the total number of input forms in the application.",
    questionType: "select",
    options: [
      { label: "1–5", value: "1-5" },
      { label: "6–15", value: "6-15" },
      { label: "16–30", value: "16-30" },
      { label: "More than 30", value: "More than 30" }
    ],
    focusAreas: ["WebApp"],
    validation: { required: true },
    category: "WebApp",
    priority: 1,
    displayOrder: 5
  },
  {
    questionId: "webapp-6",
    question: "Total number of input fields (Approximate)",
    description: "Estimate the total number of input fields throughout the application.",
    questionType: "select",
    options: [
      { label: "1–25", value: "1-25" },
      { label: "26–75", value: "26-75" },
      { label: "76–150", value: "76-150" },
      { label: "More than 150", value: "More than 150" }
    ],
    focusAreas: ["WebApp"],
    validation: { required: true },
    category: "WebApp",
    priority: 1,
    displayOrder: 6
  },
  {
    questionId: "webapp-7",
    question: "Number of APIs / Web Services",
    description: "Count how many APIs or web services the application uses or exposes.",
    questionType: "select",
    options: [
      { label: "None", value: "0" },
      { label: "1–5", value: "1-5" },
      { label: "6–15", value: "6-15" },
      { label: "More than 15", value: "More than 15" }
    ],
    focusAreas: ["WebApp"],
    validation: { required: true },
    category: "WebApp",
    priority: 1,
    displayOrder: 7
  },
  {
    questionId: "webapp-8",
    question: "Is a payment gateway integrated with the application?",
    description: "Indicate whether payment gateways are integrated.",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["WebApp"],
    validation: { required: true },
    category: "WebApp",
    priority: 1,
    displayOrder: 8
  },
    {
    questionId: "mobileapp-1",
    question: "Business functionality / purpose of the mobile application",
    description: "Describe the main business functions served by the mobile app.",
    questionType: "textarea",
    options: null,
    focusAreas: ["MobileApp"],
    validation: { required: true },
    category: "MobileApp",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "mobileapp-2",
    question: "What is the mobile application platform?",
    description: "Select the mobile platforms your app supports.",
    questionType: "checkbox",
    options: [
      { label: "iOS", value: "iOS" },
      { label: "Android", value: "Android" }
    ],
    focusAreas: ["MobileApp"],
    validation: { required: true },
    category: "MobileApp",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "mobileapp-3",
    question: "Does the mobile application have SSL pinning enabled?",
    description: "Confirm whether SSL pinning is implemented in the mobile app for enhanced security.",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["MobileApp"],
    validation: { required: true },
    category: "MobileApp",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "mobileapp-4",
    question: "Does the mobile application have root/jailbreak detection enabled?",
    description: "State if the app includes root or jailbreak detection to prevent compromised devices.",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["MobileApp"],
    validation: { required: true },
    category: "MobileApp",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "mobileapp-5",
    question: "Is a payment gateway integrated with the mobile application?",
    description: "Indicate whether a payment gateway is integrated.",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["MobileApp"],
    validation: { required: true },
    category: "MobileApp",
    priority: 1,
    displayOrder: 5
  },
  {
    questionId: "mobileapp-6",
    question: "Number of web services / APIs integrated with the mobile application",
    description: "Select the approximate number of APIs or web services integrated.",
    questionType: "select",
    options: [
      { label: "None", value: "0" },
      { label: "1–5", value: "1-5" },
      { label: "6–15", value: "6-15" },
      { label: "More than 15", value: "More than 15" }
    ],
    focusAreas: ["MobileApp"],
    validation: { required: true },
    category: "MobileApp",
    priority: 1,
    displayOrder: 6
  },
  {
    questionId: "mobileapp-7",
    question: "Number of authorization levels in the mobile application",
    description: "Select the number of authorization levels configured.",
    questionType: "select",
    options: [
      { label: "Single level", value: "Single level" },
      { label: "Two levels", value: "Two levels" },
      { label: "Three levels", value: "Three levels" },
      { label: "More than three levels", value: "More than three levels" }
    ],
    focusAreas: ["MobileApp"],
    validation: { required: true },
    category: "MobileApp",
    priority: 1,
    displayOrder: 7
  },
  {
    questionId: "mobileapp-8",
    question: "Approximate number of screens in the mobile application",
    description: "Select the approximate number of screens in the mobile app.",
    questionType: "select",
    options: [
      { label: "1–10", value: "1-10" },
      { label: "11–25", value: "11-25" },
      { label: "26–50", value: "26-50" },
      { label: "More than 50", value: "More than 50" }
    ],
    focusAreas: ["MobileApp"],
    validation: { required: true },
    category: "MobileApp",
    priority: 1,
    displayOrder: 8
  },
  {
    questionId: "mobileapp-9",
    question: "Any additional or special functionality to be considered for the security audit?",
    description: "List any special features or functionalities important for the security audit.",
    questionType: "textarea",
    options: null,
    focusAreas: ["MobileApp"],
    validation: { required: true },
    category: "MobileApp",
    priority: 1,
    displayOrder: 9
  },
    {
    questionId: "secure-code-review-1",
    question: "Description of the Application",
    description: "Provide a brief description of the application for the code review process.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Secure Code Review"],
    validation: { required: true },
    category: "Secure Code Review",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "secure-code-review-2",
    question: "Number of lines of code (approximate)",
    description: "Estimate the total lines of code in the application.",
    questionType: "select",
    options: [
      { label: "Less than 10,000", value: "Less than 10,000" },
      { label: "10,000–50,000", value: "10,000–50,000" },
      { label: "50,001–100,000", value: "50,001–100,000" },
      { label: "More than 100,000", value: "More than 100,000" }
    ],
    focusAreas: ["Secure Code Review"],
    validation: { required: true },
    category: "Secure Code Review",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "secure-code-review-3",
    question: "Primary development language (front end and back end)",
    description: "Select the main programming languages used in front-end and back-end development.",
    questionType: "checkbox",
    options: [
      { label: "JavaScript / TypeScript", value: "JavaScript / TypeScript" },
      { label: "Java", value: "Java" },
      { label: "Python", value: "Python" },
      { label: ".NET / C#", value: ".NET / C#" },
      { label: "PHP", value: "PHP" },
      { label: "Go", value: "Go" },
      { label: "Other", value: "Other" }
    ],
    focusAreas: ["Secure Code Review"],
    validation: { required: true },
    category: "Secure Code Review",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "secure-code-review-4",
    question: "Type of database used",
    description: "Select the database technologies used by the application.",
    questionType: "checkbox",
    options: [
      { label: "Relational (MySQL, PostgreSQL, Oracle, SQL Server)", value: "Relational" },
      { label: "NoSQL (MongoDB, DynamoDB, Cassandra)", value: "NoSQL" },
      { label: "In-memory (Redis, Memcached)", value: "In-memory" },
      { label: "Data warehouse", value: "Data warehouse" },
      { label: "Other", value: "Other" }
    ],
    focusAreas: ["Secure Code Review"],
    validation: { required: true },
    category: "Secure Code Review",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "secure-code-review-5",
    question: "Any other languages used in development",
    description: "List any additional programming languages used in the project.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Secure Code Review"],
    validation: { required: true },
    category: "Secure Code Review",
    priority: 1,
    displayOrder: 5
  },
  {
    questionId: "secure-code-review-6",
    question: "Is the application subject to any data security or privacy standards?",
    description: "Select applicable data security or privacy regulations.",
    questionType: "checkbox",
    options: [
      { label: "PCI DSS", value: "PCI DSS" },
      { label: "HIPAA", value: "HIPAA" },
      { label: "FERPA", value: "FERPA" },
      { label: "GDPR", value: "GDPR" },
      { label: "CCPA", value: "CCPA" },
      { label: "Other", value: "Other" },
      { label: "None", value: "None" }
    ],
    focusAreas: ["Secure Code Review"],
    validation: { required: true },
    category: "Secure Code Review",
    priority: 1,
    displayOrder: 6
  },
    {
    questionId: "api-1",
    question: "Description of the API",
    description: "Explain the purpose and capabilities of the API.",
    questionType: "textarea",
    options: null,
    focusAreas: ["API"],
    validation: { required: true },
    category: "API",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "api-2",
    question: "Total number of API endpoints",
    description: "Specify the total number of endpoints exposed by the API.",
    questionType: "select",
    options: [
      { label: "1–10", value: "1-10" },
      { label: "11–25", value: "11-25" },
      { label: "26–50", value: "26-50" },
      { label: "51–100", value: "51-100" },
      { label: "More than 100", value: "More than 100" }
    ],
    focusAreas: ["API"],
    validation: { required: true },
    category: "API",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "api-3",
    question: "Approximate number of parameters in each API endpoint",
    description: "Estimate how many parameters each API endpoint accepts on average.",
    questionType: "select",
    options: [
      { label: "1–3", value: "1-3" },
      { label: "4–7", value: "4-7" },
      { label: "8–15", value: "8-15" },
      { label: "More than 15", value: "More than 15" }
    ],
    focusAreas: ["API"],
    validation: { required: true },
    category: "API",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "api-4",
    question: "How should the API testing be conducted?",
    description: "Clarify if the API testing requires authentication credentials or not.",
    questionType: "radio",
    options: [
      { label: "With credentials (Grey box)", value: "With credentials (Grey box)" },
      { label: "Without credentials (Black box)", value: "Without credentials (Black box)" },
      { label: "Both Grey box and Black box", value: "Both Grey box and Black box" }
    ],
    focusAreas: ["API"],
    validation: { required: true },
    category: "API",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "api-5",
    question: "Number of user roles or authorization levels",
    description: "Examples: Administrator, Normal User, Privileged User.",
    questionType: "select",
    options: [
      { label: "Single role", value: "Single role" },
      { label: "Two roles", value: "Two roles" },
      { label: "Three roles", value: "Three roles" },
      { label: "More than three roles", value: "More than three roles" }
    ],
    focusAreas: ["API"],
    validation: { required: true },
    category: "API",
    priority: 1,
    displayOrder: 5
  },
    {
    questionId: "configuration-audit-1",
    question: "What is the goal of the assessment?",
    description: "State the objectives for conducting this configuration audit.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Configuration Audit"],
    validation: { required: true },
    category: "Configuration Audit",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "configuration-audit-2",
    question: "Scope of the configuration audit",
    description: "Describe the scope and boundaries of this configuration audit.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Configuration Audit"],
    validation: { required: true },
    category: "Configuration Audit",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "configuration-audit-3",
    question: "Number of endpoint devices",
    description: "Provide the count of endpoint devices within your environment.",
    questionType: "select",
    options: [
      { label: "1–50", value: "1-50" },
      { label: "51–200", value: "51-200" },
      { label: "201–500", value: "201-500" },
      { label: "More than 500", value: "More than 500" }
    ],
    focusAreas: ["Configuration Audit"],
    validation: { required: true },
    category: "Configuration Audit",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "configuration-audit-4",
    question: "Number of database servers",
    description: "Enter the number of database servers currently in use.",
    questionType: "select",
    options: [
      { label: "1–5", value: "1-5" },
      { label: "6–15", value: "6-15" },
      { label: "16–30", value: "16-30" },
      { label: "More than 30", value: "More than 30" }
    ],
    focusAreas: ["Configuration Audit"],
    validation: { required: true },
    category: "Configuration Audit",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "configuration-audit-5",
    question: "Number of network devices",
    description: "Specify how many network devices are included in the audit scope.",
    questionType: "select",
    options: [
      { label: "1–10", value: "1-10" },
      { label: "11–50", value: "11-50" },
      { label: "51–100", value: "51-100" },
      { label: "More than 100", value: "More than 100" }
    ],
    focusAreas: ["Configuration Audit"],
    validation: { required: true },
    category: "Configuration Audit",
    priority: 1,
    displayOrder: 5
  },
  {
    questionId: "configuration-audit-6",
    question: "Number of security devices",
    description: "Give the count of security devices like firewalls, IDS, or IPS systems.",
    questionType: "select",
    options: [
      { label: "1–5", value: "1-5" },
      { label: "6–15", value: "6-15" },
      { label: "16–30", value: "16-30" },
      { label: "More than 30", value: "More than 30" }
    ],
    focusAreas: ["Configuration Audit"],
    validation: { required: true },
    category: "Configuration Audit",
    priority: 1,
    displayOrder: 6
  },
  {
    questionId: "configuration-audit-7",
    question: "Cloud platforms used",
    description: "Select the cloud platforms used in your environment.",
    questionType: "checkbox",
    options: [
      { label: "AWS", value: "AWS" },
      { label: "Azure", value: "Azure" },
      { label: "Google Cloud Platform", value: "GCP" },
      { label: "Private Cloud", value: "Private Cloud" }
    ],
    focusAreas: ["Configuration Audit"],
    validation: { required: true },
    category: "Configuration Audit",
    priority: 1,
    displayOrder: 7
  },
  {
    questionId: "configuration-audit-8",
    question: "Operating systems used",
    description: "Select the operating systems deployed in your environment.",
    questionType: "checkbox",
    options: [
      { label: "Windows", value: "Windows" },
      { label: "Linux", value: "Linux" },
      { label: "macOS", value: "macOS" },
      { label: "Unix", value: "Unix" },
      { label: "Other", value: "Other" }
    ],
    focusAreas: ["Configuration Audit"],
    validation: { required: true },
    category: "Configuration Audit",
    priority: 1,
    displayOrder: 8
  },
  {
    questionId: "configuration-audit-9",
    question: "Any other devices",
    description: "Mention any other devices relevant to the audit not covered previously.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Configuration Audit"],
    validation: { required: true },
    category: "Configuration Audit",
    priority: 1,
    displayOrder: 9
  },
    {
    questionId: "firewall-review-1",
    question: "What is the goal of the audit?",
    description: "Explain the objectives for conducting the firewall review.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Firewall Review"],
    validation: { required: true },
    category: "Firewall Review",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "firewall-review-2",
    question: "How many firewalls are used?",
    description: "Select the total number of firewalls deployed.",
    questionType: "select",
    options: [
      { label: "1", value: "1" },
      { label: "2–5", value: "2-5" },
      { label: "6–10", value: "6-10" },
      { label: "More than 10", value: "More than 10" }
    ],
    focusAreas: ["Firewall Review"],
    validation: { required: true },
    category: "Firewall Review",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "firewall-review-3",
    question: "What type of firewall is used?",
    description: "Select the type(s) of firewall technology in use.",
    questionType: "checkbox",
    options: [
      { label: "Hardware Firewall", value: "Hardware Firewall" },
      { label: "Software Firewall", value: "Software Firewall" },
      { label: "Cloud-based Firewall", value: "Cloud-based Firewall" },
      { label: "Next-Generation Firewall (NGFW)", value: "Next-Generation Firewall (NGFW)" }
    ],
    focusAreas: ["Firewall Review"],
    validation: { required: true },
    category: "Firewall Review",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "firewall-review-4",
    question: "What is the current firewall version and firmware?",
    description: "Specify the current firmware and software version of your firewalls.",
    questionType: "text",
    options: null,
    focusAreas: ["Firewall Review"],
    validation: { required: true },
    category: "Firewall Review",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "firewall-review-5",
    question: "How many firewall rules are there (approximate)?",
    description: "Select the approximate number of firewall rules currently configured.",
    questionType: "select",
    options: [
      { label: "1–50", value: " 1_50" },
      { label: "51–200", value: "51_200" },
      { label: "201–500", value: "201_500" },
      { label: "More than 500", value: "more_than_500" }
    ],
    focusAreas: ["Firewall Review"],
    validation: { required: true },
    category: "Firewall Review",
    priority: 1,
    displayOrder: 5
  },
  {
    questionId: "architecture-review-1",
    question: "What is the goal of the assessment?",
    description: "State the objectives of your architecture review.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Architecture Review"],
    validation: { required: true },
    category: "Architecture Review",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "architecture-review-2",
    question: "Please share the network architecture diagram",
    description: "Provide the network architecture diagram details or reference link for assessment.",
    questionType: "textarea",
    options: null,
    focusAreas: ["Architecture Review"],
    validation: { required: true },
    category: "Architecture Review",
    priority: 1,
    displayOrder: 2
  },
    {
    questionId: "gdpr-1",
    question: "Additional locations (if any)",
    description: "List other office locations or branches relevant to GDPR scope.",
    questionType: "textarea",
    options: null,
    focusAreas: ["GDPR"],
    validation: { required: false },
    category: "GDPR",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "gdpr-2",
    question: "Number of employees at other locations",
    description: "Select the approximate number of employees across other locations.",
    questionType: "select",
    options: [
      { label: "1–50", value: "1–50" },
      { label: "51–200", value: "51–200" },
      { label: "201–500", value: "201–500" },
      { label: "More than 500", value: "More than 500" }
    ],
    focusAreas: ["GDPR"],
    validation: { required: false },
    category: "GDPR",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "gdpr-3",
    question: "Locations for GDPR compliance assessment",
    description: "Specify the sites or locations that fall under GDPR assessment scope.",
    questionType: "textarea",
    options: null,
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "gdpr-4",
    question: "Key services or products offered",
    description: "List the primary services or products offered by your organization.",
    questionType: "textarea",
    options: null,
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "gdpr-5",
    question: "Total number of data subjects affected",
    description: "Estimate how many individuals’ personal data are collected, processed, or stored.",
    questionType: "select",
    options: [
      { label: "Less than 1,000", value: "Less than 1,000" },
      { label: "1,000–10,000", value: "1,000–10,000" },
      { label: "10,001–100,000", value: "10,001–100,000" },
      { label: "More than 100,000", value: "More than 100,000" }
    ],
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 5
  },
  {
    questionId: "gdpr-6",
    question: "Type of personal data handled",
    description: "Select the categories of personal data handled.",
    questionType: "checkbox",
    options: [
      { label: "Basic personal data", value: "Basic personal data" },
      { label: "Sensitive personal data", value: "Sensitive personal data" },
      { label: "Special category data", value: "Special category data" }
    ],
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 6
  },
  {
    questionId: "gdpr-7",
    question: "Data collection methods",
    description: "Select how personal data is collected.",
    questionType: "checkbox",
    options: [
      { label: "Online forms", value: "Online forms" },
      { label: "Registrations", value: "Registrations" },
      { label: "Mobile applications", value: "Mobile applications" },
      { label: "Third-party sources", value: "Third-party sources" }
    ],
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 7
  },
  {
    questionId: "gdpr-8",
    question: "Data processing activities",
    description: "Select applicable processing activities.",
    questionType: "checkbox",
    options: [
      { label: "Marketing", value: "Marketing" },
      { label: "Profiling", value: "Profiling" },
      { label: "Analytics", value: "Analytics" },
      { label: "Customer management", value: "Customer management" }
    ],
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 8
  },
  {
    questionId: "gdpr-9",
    question: "Data storage locations",
    description: "Select where personal data is stored.",
    questionType: "checkbox",
    options: [
      { label: "On-premises", value: "On-premises" },
      { label: "Cloud", value: "Cloud" },
      { label: "Hybrid", value: "Hybrid" }
    ],
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 9
  },
  {
    questionId: "gdpr-10",
    question: "Data transfer practices outside EEA",
    description: "Do you transfer personal data outside the EEA?",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 10
  },
  {
    questionId: "gdpr-11",
    question: "Data retention policy",
    description: "Describe your data retention policy and durations.",
    questionType: "textarea",
    options: null,
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 11
  },
  {
    questionId: "gdpr-12",
    question: "Existing certifications or compliance frameworks",
    description: "Select applicable certifications or frameworks.",
    questionType: "checkbox",
    options: [
      { label: "ISO 27701", value: "ISO 27701" },
      { label: "ISO 27001", value: "ISO 27001" },
      { label: "SOC 2", value: "SOC 2" },
      { label: "Other", value: "Other" }
    ],
    focusAreas: ["GDPR"],
    validation: { required: false },
    category: "GDPR",
    priority: 1,
    displayOrder: 12
  },
  {
    questionId: "gdpr-13",
    question: "Existing privacy policies and procedures",
    description: "Do you have documented privacy policies and procedures?",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 13
  },
  {
    questionId: "gdpr-14",
    question: "Data Protection Officer (DPO) appointed",
    description: "Is a Data Protection Officer formally appointed?",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 14
  },
  {
    questionId: "gdpr-15",
    question: "Data subject rights management",
    description: "Describe how data subject requests are managed.",
    questionType: "textarea",
    options: null,
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 15
  },
  {
    questionId: "gdpr-16",
    question: "Date of last data privacy audit or assessment",
    description: "Provide the most recent audit or assessment date related to data privacy.",
    questionType: "text",
    options: null,
    focusAreas: ["GDPR"],
    validation: { required: false },
    category: "GDPR",
    priority: 1,
    displayOrder: 16
  },
  {
    questionId: "gdpr-17",
    question: "Target compliance date",
    description: "Specify the desired deadline for achieving GDPR compliance.",
    questionType: "text",
    options: null,
    focusAreas: ["GDPR"],
    validation: { required: false },
    category: "GDPR",
    priority: 1,
    displayOrder: 17
  },
  {
    questionId: "gdpr-18",
    question: "Main objectives for GDPR compliance",
    description: "State key compliance objectives such as regulatory compliance or customer trust.",
    questionType: "textarea",
    options: null,
    focusAreas: ["GDPR"],
    validation: { required: true },
    category: "GDPR",
    priority: 1,
    displayOrder: 18
  },
    {
    questionId: "dpdp-1",
    question: "Additional locations (if any)",
    description: "List other locations relevant to DPDP compliance scope.",
    questionType: "textarea",
    options: null,
    focusAreas: ["DPDP Act"],
    validation: { required: false },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "dpdp-2",
    question: "Number of employees at other locations",
    description: "Select the approximate number of employees across other locations.",
    questionType: "select",
    options: [
      { label: "1–50", value: "1–50" },
      { label: "51–200", value: "51–200" },
      { label: "201–500", value: "201–500" },
      { label: "More than 500", value: "More than 500" }
    ],
    focusAreas: ["DPDP Act"],
    validation: { required: false },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "dpdp-3",
    question: "Locations for compliance assessment",
    description: "Specify sites or locations included in the DPDP assessment scope.",
    questionType: "textarea",
    options: null,
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "dpdp-4",
    question: "Key services or products offered",
    description: "List the primary services or products offered.",
    questionType: "textarea",
    options: null,
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "dpdp-5",
    question: "Total number of data subjects",
    description: "Estimate how many individuals’ personal data are collected, processed, or stored.",
    questionType: "select",
    options: [
      { label: "Less than 1,000", value: "Less than 1,000" },
      { label: "1,000–10,000", value: "1,000–10,000" },
      { label: "10,001–100,000", value: "10,001–100,000" },
      { label: "More than 100,000", value: "More than 100,000" }
    ],
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 5
  },
  {
    questionId: "dpdp-6",
    question: "Type of personal data handled",
    description: "Select the categories of personal data handled.",
    questionType: "checkbox",
    options: [
      { label: "Basic personal data", value: "Basic personal data" },
      { label: "Sensitive personal data", value: "Sensitive personal data" },
      { label: "Critical personal data", value: "Critical personal data" }
    ],
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 6
  },
  {
    questionId: "dpdp-7",
    question: "Data collection practices",
    description: "Select how personal data is collected.",
    questionType: "checkbox",
    options: [
      { label: "Online forms", value: "Online forms" },
      { label: "Mobile applications", value: "Mobile applications" },
      { label: "Third-party sources", value: "Third-party sources" },
      { label: "Offline / manual collection", value: "Offline / manual collection" }
    ],
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 7
  },
  {
    questionId: "dpdp-8",
    question: "Data processing activities",
    description: "Select applicable data processing activities.",
    questionType: "checkbox",
    options: [
      { label: "Customer management", value: "Customer management" },
      { label: "Marketing", value: "Marketing" },
      { label: "Analytics / profiling", value: "Analytics / profiling" },
      { label: "Billing / payments", value: "Billing / payments" }
    ],
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 8
  },
  {
    questionId: "dpdp-9",
    question: "Data storage locations",
    description: "Select where personal data is stored.",
    questionType: "checkbox",
    options: [
      { label: "On-premises", value: "On-premises" },
      { label: "Cloud", value: "Cloud" },
      { label: "Hybrid", value: "Hybrid" }
    ],
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 9
  },
  {
    questionId: "dpdp-10",
    question: "Data transfer outside India",
    description: "Do you transfer personal data outside India?",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 10
  },
  {
    questionId: "dpdp-11",
    question: "Existing data protection certifications or frameworks",
    description: "List applicable certifications or frameworks.",
    questionType: "checkbox",
    options: [
      { label: "ISO 27701", value: "ISO 27701" },
      { label: "ISO 27001", value: "ISO 27001" },
      { label: "GDPR", value: "GDPR" },
      { label: "Other", value: "Other" }
    ],
    focusAreas: ["DPDP Act"],
    validation: { required: false },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 11
  },
  {
    questionId: "dpdp-12",
    question: "Privacy policy complies with DPDP Act",
    description: "Is your privacy policy updated to meet DPDP requirements?",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 12
  },
  {
    questionId: "dpdp-13",
    question: "Data Protection Officer (DPO) appointed",
    description: "Is a Data Protection Officer formally appointed?",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 13
  },
  {
    questionId: "dpdp-14",
    question: "Data subject rights management",
    description: "Describe how data principal requests are managed under DPDP.",
    questionType: "textarea",
    options: null,
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 14
  },
  {
    questionId: "dpdp-15",
    question: "Date of last data privacy audit or assessment",
    description: "Provide the most recent audit or assessment date related to data privacy.",
    questionType: "text",
    options: null,
    focusAreas: ["DPDP Act"],
    validation: { required: false },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 15
  },
  {
    questionId: "dpdp-16",
    question: "Target compliance date",
    description: "Specify the desired deadline for achieving DPDP compliance.",
    questionType: "text",
    options: null,
    focusAreas: ["DPDP Act"],
    validation: { required: false },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 16
  },
  {
    questionId: "dpdp-17",
    question: "Main objectives for DPDP compliance",
    description: "State key objectives such as regulatory compliance or customer trust.",
    questionType: "textarea",
    options: null,
    focusAreas: ["DPDP Act"],
    validation: { required: true },
    category: "DPDP Act",
    priority: 1,
    displayOrder: 17
  },
    {
    questionId: "iso9001-1",
    question: "Number of locations",
    description: "Select the total number of operating locations.",
    questionType: "select",
    options: [
      { label: "1", value: "1" },
      { label: "2–5", value: "2–5" },
      { label: "6–10", value: "6–10" },
      { label: "More than 10", value: "More than 10" }
    ],
    focusAreas: ["ISO 9001", "ISO 9001 QMS"],
    validation: { required: true },
    category: "ISO 9001 QMS",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "iso9001-2",
    question: "Primary reasons for seeking ISO 9001 certification",
    description: "Describe the main reasons and business drivers for ISO 9001 certification.",
    questionType: "textarea",
    options: null,
    focusAreas: ["ISO 9001", "ISO 9001 QMS"],
    validation: { required: true },
    category: "ISO 9001 QMS",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "iso9001-3",
    question: "Locations or departments included in ISO 9001 scope",
    description: "List the locations and departments that will be within ISO 9001 certification scope.",
    questionType: "textarea",
    options: null,
    focusAreas: ["ISO 9001", "ISO 9001 QMS"],
    validation: { required: true },
    category: "ISO 9001 QMS",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "iso9001-4",
    question: "Processes or departments to be excluded",
    description: "Specify any processes or departments that will be excluded from the ISO 9001 scope.",
    questionType: "textarea",
    options: null,
    focusAreas: ["ISO 9001", "ISO 9001 QMS"],
    validation: { required: false },
    category: "ISO 9001 QMS",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "iso9001-5",
    question: "Existing quality manual and documented procedures",
    description: "Do you have a Quality Manual and documented procedures in place?",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["ISO 9001", "ISO 9001 QMS"],
    validation: { required: true },
    category: "ISO 9001 QMS",
    priority: 1,
    displayOrder: 5
  },
  {
    questionId: "iso9001-6",
    question: "Records of customer feedback and corrective actions",
    description: "Do you maintain records for customer feedback and corrective actions?",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["ISO 9001", "ISO 9001 QMS"],
    validation: { required: true },
    category: "ISO 9001 QMS",
    priority: 1,
    displayOrder: 6
  },
  {
    questionId: "iso9001-7",
    question: "Employee training on ISO 9001 requirements",
    description: "Have employees received training on ISO 9001 requirements?",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["ISO 9001", "ISO 9001 QMS"],
    validation: { required: true },
    category: "ISO 9001 QMS",
    priority: 1,
    displayOrder: 7
  },
  {
    questionId: "iso9001-8",
    question: "Target date for achieving ISO 9001 certification",
    description: "Provide the desired timeline or deadline for certification.",
    questionType: "text",
    options: null,
    focusAreas: ["ISO 9001", "ISO 9001 QMS"],
    validation: { required: false },
    category: "ISO 9001 QMS",
    priority: 1,
    displayOrder: 8
  },
  {
    questionId: "iso9001-9",
    question: "Specific expectations or consulting requirements",
    description: "Describe any specific expectations or requirements for the consulting project.",
    questionType: "textarea",
    options: null,
    focusAreas: ["ISO 9001", "ISO 9001 QMS"],
    validation: { required: false },
    category: "ISO 9001 QMS",
    priority: 1,
    displayOrder: 9
  },
  {
    questionId: "iso9001-10",
    question: "Additional relevant information",
    description: "Provide any other relevant information for ISO 9001 scoping.",
    questionType: "textarea",
    options: null,
    focusAreas: ["ISO 9001", "ISO 9001 QMS"],
    validation: { required: false },
    category: "ISO 9001 QMS",
    priority: 1,
    displayOrder: 10
  },
    {
    questionId: "iso27001-1",
    question: "Additional locations (if any)",
    description: "List other locations relevant to ISO 27001 certification scope.",
    questionType: "textarea",
    options: null,
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: false },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 1
  },
  {
    questionId: "iso27001-2",
    question: "Number of employees at other locations",
    description: "Select the approximate number of employees across other locations.",
    questionType: "select",
    options: [
      { label: "1–50", value: "1–50" },
      { label: "51–200", value: "51–200" },
      { label: "201–500", value: "201–500" },
      { label: "More than 500", value: "More than 500" }
    ],
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: false },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 2
  },
  {
    questionId: "iso27001-3",
    question: "Locations for certification (sites / locations)",
    description: "Specify the sites or locations that will be part of ISO 27001 certification.",
    questionType: "textarea",
    options: null,
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: true },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 3
  },
  {
    questionId: "iso27001-4",
    question: "Key services or products offered",
    description: "List the primary services or products offered by your organization.",
    questionType: "textarea",
    options: null,
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: true },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 4
  },
  {
    questionId: "iso27001-5",
    question: "Number of critical applications",
    description: "Select the approximate number of critical applications.",
    questionType: "select",
    options: [
      { label: "None", value: "None" },
      { label: "1–5", value: "1–5" },
      { label: "6–15", value: "6–15" },
      { label: "More than 15", value: "More than 15" }
    ],
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: true },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 5
  },
  {
    questionId: "iso27001-6",
    question: "Data sensitivity level",
    description: "Select the overall data sensitivity level handled by the organization.",
    questionType: "select",
    options: [
      { label: "Public", value: "Public" },
      { label: "Internal", value: "Internal" },
      { label: "Confidential", value: "Confidential" },
      { label: "Highly Confidential", value: "Highly Confidential" }
    ],
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: true },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 6
  },
  {
    questionId: "iso27001-7",
    question: "Existing information security policies and procedures available",
    description: "Do you have documented information security policies and procedures?",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: true },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 7
  },
  {
    questionId: "iso27001-8",
    question: "Existing risk assessment and treatment process available",
    description: "Do you have a risk assessment and treatment process implemented?",
    questionType: "radio",
    options: [
      { label: "Yes", value: "Yes" },
      { label: "No", value: "No" }
    ],
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: true },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 8
  },
  {
    questionId: "iso27001-9",
    question: "Target certification date",
    description: "Specify the desired deadline for achieving ISO 27001 certification.",
    questionType: "text",
    options: null,
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: false },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 9
  },
  {
    questionId: "iso27001-10",
    question: "Main objectives for ISO 27001 certification",
    description: "State key objectives such as compliance, customer requirements, or risk management.",
    questionType: "textarea",
    options: null,
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: true },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 10
  },
  {
    questionId: "iso27001-11",
    question: "Challenges faced in information security",
    description: "Describe current information security challenges.",
    questionType: "textarea",
    options: null,
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: false },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 11
  },
  {
    questionId: "iso27001-12",
    question: "Specific requirements or expectations from ISO 27001 process",
    description: "Share any specific expectations or requirements for the certification process.",
    questionType: "textarea",
    options: null,
    focusAreas: ["ISO 27001", "ISO 27001 ISMS"],
    validation: { required: false },
    category: "ISO 27001 ISMS",
    priority: 1,
    displayOrder: 12
  }
];

(async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || process.env.DATABASE_URL;
    if (!MONGODB_URI) throw new Error('❌ MONGODB_URI not found');
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    await Question.deleteMany({});
    console.log('🗑️ Cleared old questions');
    await Question.insertMany(sampleQuestions);
    console.log(`✅ Inserted ${sampleQuestions.length} questions`);
  } catch (err) {
    console.error('❌ Error:', err);
  } finally {
    await mongoose.disconnect();
    console.log('📤 Disconnected from MongoDB');
  }
})();
