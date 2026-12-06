export type SeedFounder = {
  id: string;
  fullName: string;
  position: string;
  background: string;
  expertiseTags: string[];
  education?: string;
  priorCompany?: string;
  sourceUrl: string;
  sourceLabel: string;
  email?: { address: string; sourceUrl: string; discoveryMethod: string };
  additionalSources?: SeedSource[];
};

export type SeedSource = { url: string; label: string; factScope: string };

export type SeedStartup = {
  id: string;
  name: string;
  description: string;
  website: string;
  industry: string;
  stage?: string;
  headquarters?: string;
  productDescription: string;
  productTags: string[];
  technologyInfo?: string;
  sourceUrl: string;
  sourceLabel: string;
  additionalSources?: SeedSource[];
  founders: SeedFounder[];
};

export const researchedAt = "2026-12-06";

export const startupSeed: SeedStartup[] = [
  { id: "razorpay", name: "Razorpay", description: "Payments infrastructure and business financial products for Indian businesses.", website: "https://razorpay.com", industry: "Fintech", headquarters: "Bengaluru, India", productDescription: "Digital payment products, business banking and payment infrastructure.", productTags: ["payments", "fintech", "APIs", "developer tools"], sourceUrl: "https://razorpay.com/about/", sourceLabel: "Official company overview", founders: [
    { id: "harshil-mathur", fullName: "Harshil Mathur", position: "CEO and Co-founder", background: "Leads Razorpay as CEO and co-founder.", expertiseTags: [], sourceUrl: "https://razorpay.com/newsroom/leadership-team/", sourceLabel: "Official leadership profile" },
    { id: "shashank-kumar", fullName: "Shashank Kumar", position: "Managing Director and Co-founder", background: "Co-founded Razorpay and serves as its managing director.", expertiseTags: [], sourceUrl: "https://razorpay.com/newsroom/leadership-team/", sourceLabel: "Official leadership profile" },
  ] },
  { id: "postman", name: "Postman", description: "An API platform for building, testing, documenting and using APIs.", website: "https://www.postman.com", industry: "Developer tools", headquarters: "San Francisco, United States; founded in Bengaluru, India", productDescription: "A collaborative API platform that supports the API development lifecycle.", productTags: ["APIs", "developer tools", "software engineering", "JavaScript"], sourceUrl: "https://www.postman.com/company/about-postman/", sourceLabel: "Official about page", founders: [
    { id: "abhinav-asthana", fullName: "Abhinav Asthana", position: "CEO and Co-founder", background: "Started Postman as a developer side project to simplify API testing; previously worked at Yahoo.", expertiseTags: ["API testing", "developer tools", "software engineering"], education: "B.E. (with honors), BITS Pilani", priorCompany: "Yahoo", sourceUrl: "https://www.postman.com/company/press-media/", sourceLabel: "Official founder biography" },
    { id: "ankit-sobti", fullName: "Ankit Sobti", position: "Co-founder", background: "Joined Abhinav Asthana to build Postman after they met while working in engineering roles.", expertiseTags: ["APIs", "engineering", "software development"], education: "B.E., NSUT; MBA, Indian School of Business", priorCompany: "Adobe; Yahoo", sourceUrl: "https://www.postman.com/company/press-media/", sourceLabel: "Official founder biography" },
    { id: "abhijit-kane", fullName: "Abhijit Kane", position: "Product Architect and Co-founder", background: "Joined Abhinav Asthana and Ankit Sobti to build Postman after working with them on an API project; his official biography lists earlier work at Adobe, Walmart and TeliportMe.", expertiseTags: ["API development", "product"], education: "B.E. (with honors), BITS Pilani", priorCompany: "Adobe; Walmart; TeliportMe", sourceUrl: "https://www.postman.com/company/press-media/", sourceLabel: "Official founder biography" },
  ] },
  { id: "zerodha", name: "Zerodha", description: "An Indian discount brokerage and technology-led investing platform.", website: "https://zerodha.com", industry: "Fintech", headquarters: "Bengaluru, India", productDescription: "Online broking and technology products for traders and investors.", productTags: ["fintech", "investing", "brokerage", "developer tools"], sourceUrl: "https://zerodha.com/about/", sourceLabel: "Official company and people page", founders: [
    { id: "nithin-kamath", fullName: "Nithin Kamath", position: "Founder and CEO", background: "Founded Zerodha after a decade working as a trader; leads the company as CEO.", expertiseTags: ["trading", "fintech", "investing"], sourceUrl: "https://zerodha.com/about/", sourceLabel: "Official founder profile" },
    { id: "nikhil-kamath", fullName: "Nikhil Kamath", position: "Co-founder", background: "Listed by Zerodha as a co-founder.", expertiseTags: ["investing", "fintech"], sourceUrl: "https://zerodha.com/about/", sourceLabel: "Official people page" },
  ] },
  { id: "groww", name: "Groww", description: "An investing platform founded by four former Flipkart colleagues.", website: "https://groww.in", industry: "Fintech", headquarters: "Bengaluru, India", productDescription: "A customer-facing investment platform spanning stocks and other investment products.", productTags: ["fintech", "investing", "consumer products", "product engineering"], sourceUrl: "https://groww.in/about-us", sourceLabel: "Official company overview", additionalSources: [
    { url: "https://groww.in/investor-relations/governance/board-of-directors", label: "Official governance page", factScope: "Co-founder identities and company roles" },
  ], founders: [
    { id: "lalit-keshre", fullName: "Lalit Keshre", position: "Co-founder and CEO", background: "Co-founded Groww after product work at Flipkart; leads product and customer experience.", expertiseTags: ["product", "fintech", "investing"], education: "IIT Bombay", priorCompany: "Flipkart", sourceUrl: "https://groww.in/blog/about-groww-founders-journey-investors-and-more", sourceLabel: "Official company founder article" },
    { id: "harsh-jain", fullName: "Harsh Jain", position: "Co-founder and COO", background: "Co-founded Groww after working with the other founders at Flipkart.", expertiseTags: ["fintech", "investing"], priorCompany: "Flipkart", sourceUrl: "https://groww.in/investor-relations/governance/board-of-directors", sourceLabel: "Official governance page" },
    { id: "ishan-bansal", fullName: "Ishan Bansal", position: "Co-founder and CFO", background: "Co-founded Groww after working with the other founders at Flipkart.", expertiseTags: ["fintech", "investing"], priorCompany: "Flipkart", sourceUrl: "https://groww.in/investor-relations/governance/board-of-directors", sourceLabel: "Official governance page" },
    { id: "neeraj-singh", fullName: "Neeraj Singh", position: "Co-founder and CTO", background: "Co-founded Groww after working with the other founders at Flipkart.", expertiseTags: ["engineering", "fintech"], priorCompany: "Flipkart", sourceUrl: "https://groww.in/investor-relations/governance/board-of-directors", sourceLabel: "Official governance page" },
  ] },
  { id: "ather", name: "Ather Energy", description: "An Indian electric two-wheeler company and charging network.", website: "https://www.atherenergy.com", industry: "Mobility and climate", headquarters: "Bengaluru, India", productDescription: "Electric scooters, accessories and the Ather Grid charging network.", productTags: ["electric vehicles", "mobility", "hardware", "climate"], sourceUrl: "https://www.atherenergy.com", sourceLabel: "Official company website", additionalSources: [
    { url: "https://www.atherenergy.com/investor-relations/contact-details", label: "Official investor relations contact details", factScope: "Registered and corporate office location; current leadership roles" },
    { url: "https://media.atherenergy.com/Impact-Report-2024.pdf", label: "Official impact report", factScope: "Company impact and mobility context" },
  ], founders: [
    { id: "tarun-mehta", fullName: "Tarun Mehta", position: "CEO and Co-founder", background: "Co-founded Ather and leads product, business and growth; the company describes his background in EV engineering and product development.", expertiseTags: ["electric vehicles", "product development", "engineering"], education: "Engineering Design, IIT Madras", sourceUrl: "https://media.atherenergy.com/Ather-Sustainability-Report-FY23-FY24-FY25.pdf", sourceLabel: "Official sustainability report" },
    { id: "swapnil-jain", fullName: "Swapnil Jain", position: "CTO and Co-founder", background: "Co-founded Ather and leads its technology roadmap as CTO.", expertiseTags: ["electric vehicles", "technology", "engineering"], education: "Engineering Design, IIT Madras", sourceUrl: "https://media.atherenergy.com/Ather-Sustainability-Report-FY23-FY24-FY25.pdf", sourceLabel: "Official sustainability report" },
  ] },
  { id: "meesho", name: "Meesho", description: "An e-commerce marketplace built to help people and small businesses sell online.", website: "https://www.meesho.io", industry: "E-commerce", headquarters: "Bengaluru, India", productDescription: "A marketplace and commerce platform focused on broad access for sellers and shoppers.", productTags: ["e-commerce", "marketplace", "consumer products", "scale"], sourceUrl: "https://www.meesho.io/life", sourceLabel: "Official leadership and company page", additionalSources: [
    { url: "https://www.meesho.io/jobs/open-recruitment", label: "Official careers listing", factScope: "An official hiring listing names Bangalore as an office location; headquarters are not claimed from this source" },
  ], founders: [
    { id: "vidit-aatrey", fullName: "Vidit Aatrey", position: "Co-founder and CEO", background: "Co-founded Meesho; the company profile notes earlier work at ITC and InMobi.", expertiseTags: ["e-commerce", "product", "growth"], education: "IIT Delhi", priorCompany: "ITC; InMobi", sourceUrl: "https://www.meesho.io/life", sourceLabel: "Official founder biography" },
    { id: "sanjeev-barnwal", fullName: "Sanjeev Barnwal", position: "Co-founder and CTO", background: "Co-founded Meesho and leads technology; the company profile notes prior work on Sony's DSLR development team.", expertiseTags: ["software engineering", "e-commerce", "technology"], education: "IIT Delhi", priorCompany: "Sony", sourceUrl: "https://www.meesho.io/life", sourceLabel: "Official founder biography" },
  ] },
  { id: "swiggy", name: "Swiggy", description: "An on-demand convenience platform across food delivery and quick commerce.", website: "https://www.swiggy.com", industry: "Consumer and logistics", headquarters: "Bengaluru, India", productDescription: "Food delivery, quick commerce and related convenience services.", productTags: ["logistics", "marketplace", "foodtech", "consumer platforms"], sourceUrl: "https://www.swiggy.com/corporate/", sourceLabel: "Official corporate page", additionalSources: [
    { url: "https://www.swiggy.com/corporate/profile-detail-page/", label: "Official founder profile", factScope: "Sriharsha Majety's founder role, background and Swiggy head office address" },
    { url: "https://www.swiggy.com/corporate/wp-content/uploads/2025/07/Swiggy-Annual-Report-FY-2024-25.pdf", label: "Official FY 2024-25 annual report", factScope: "Lakshmi Nandan Reddy Obul's current director role" },
  ], founders: [
    { id: "sriharsha-majety", fullName: "Sriharsha Majety", position: "Co-founder and Group CEO", background: "Co-founded Swiggy and leads its convenience platform; previously worked at Nomura International.", expertiseTags: ["consumer platforms", "logistics", "food delivery"], education: "Engineering, BITS Pilani; MBA, IIM Calcutta", priorCompany: "Nomura International", sourceUrl: "https://www.swiggy.com/corporate/profile-detail-page/", sourceLabel: "Official founder profile", email: { address: "harsha@swiggy.in", sourceUrl: "https://www.swiggy.com/corporate/wp-content/uploads/2024/09/Swiggy-Limited-UDRHP-I-Filing-Version-v2-September-26-2024.pdf", discoveryMethod: "Published in Swiggy's official 2024 Updated Draft Red Herring Prospectus. This is a historical filing; current deliverability and mailbox ownership have not been checked." } },
    { id: "nandan-reddy", fullName: "Lakshmi Nandan Reddy Obul", position: "Co-founder and Whole-time Director", background: "Co-founded Swiggy and serves as a whole-time director and Head of Innovation.", expertiseTags: [], sourceUrl: "https://blog.swiggy.com/news/swiggy-appoints-three-independent-directors-to-its-board/", sourceLabel: "Official co-founder announcement", additionalSources: [
      { url: "https://www.swiggy.com/corporate/wp-content/uploads/2025/07/Swiggy-Annual-Report-FY-2024-25.pdf", label: "Official FY 2024-25 annual report", factScope: "Published Whole-time Director and Head of Innovation role" },
    ], email: { address: "nandan@swiggy.in", sourceUrl: "https://www.swiggy.com/corporate/wp-content/uploads/2024/09/Swiggy-Limited-UDRHP-I-Filing-Version-v2-September-26-2024.pdf", discoveryMethod: "Published in Swiggy's official 2024 Updated Draft Red Herring Prospectus. This is a historical filing; current deliverability and mailbox ownership have not been checked." } },
  ] },
  { id: "phonepe", name: "PhonePe", description: "A technology platform for payments and consumer financial products.", website: "https://www.phonepe.com", industry: "Fintech", headquarters: "Bengaluru, India", productDescription: "Digital payments alongside insurance, lending and investment products.", productTags: ["payments", "fintech", "consumer platforms", "scale"], sourceUrl: "https://ir.phonepe.com/governance/", sourceLabel: "Official governance and founder page", additionalSources: [
    { url: "https://ir.phonepe.com/contact-us/", label: "Official investor relations contact page", factScope: "Registered office and investor contact address" },
  ], founders: [
    { id: "sameer-nigam", fullName: "Sameer Nigam", position: "Founder and CEO", background: "Founder and CEO of PhonePe.", expertiseTags: [], sourceUrl: "https://ir.phonepe.com/governance/", sourceLabel: "Official founder profile" },
    { id: "rahul-chari", fullName: "Rahul Chari", position: "Founder and CTO", background: "Founder and technology leader at PhonePe.", expertiseTags: ["engineering"], sourceUrl: "https://ir.phonepe.com/governance/", sourceLabel: "Official founder profile" },
    { id: "burzin-engineer", fullName: "Burzin Engineer", position: "Founder and Chief Reliability Officer", background: "Founder and reliability leader at PhonePe.", expertiseTags: ["reliability"], sourceUrl: "https://ir.phonepe.com/governance/", sourceLabel: "Official founder profile" },
  ] },
  { id: "cred", name: "CRED", description: "A financial platform with products for payments, lending, insurance, wealth and lifestyle.", website: "https://cred.club", industry: "Fintech", headquarters: "Bengaluru, India", productDescription: "Financial products for creditworthy members, spanning payments, lending, insurance and wealth.", productTags: ["fintech", "credit", "consumer platforms", "payments"], sourceUrl: "https://newsroom.cred.club/cred-to-raise-8-550-crore-us-900m-from-meta/", sourceLabel: "Official company announcement", additionalSources: [
    { url: "https://cred.club/terms", label: "Official terms and conditions", factScope: "Published corporate office address in Bengaluru" },
  ], founders: [
    { id: "kunal-shah", fullName: "Kunal Shah", position: "Founder (transitioned from CEO in 2026)", background: "Founded CRED in 2018; the company announced in 2026 that he would leave the CEO role and transition to Meta.", expertiseTags: ["fintech", "credit", "consumer products"], sourceUrl: "https://newsroom.cred.club/cred-to-raise-8-550-crore-us-900m-from-meta/", sourceLabel: "Official founder and leadership transition announcement" },
  ] },
  { id: "freshworks", name: "Freshworks", description: "India-born business software company with customer and IT service products.", website: "https://www.freshworks.com", industry: "SaaS", stage: "Public company", headquarters: "San Mateo, United States; founded in Chennai, India", productDescription: "Cloud software for customer service and IT service management.", productTags: ["SaaS", "customer support", "IT service management", "AI"], sourceUrl: "https://www.freshworks.com/press-releases/freshworks-announces-ceo-transition/", sourceLabel: "Official company history and leadership release", founders: [
    { id: "girish-mathrubootham", fullName: "Girish Mathrubootham", position: "Founder (former CEO and Executive Chair)", background: "Founded Freshworks in Chennai in 2010; company disclosures document his transition out of executive and board roles by December 2025.", expertiseTags: ["SaaS", "customer support", "business software"], sourceUrl: "https://ir.freshworks.com/static-files/88af4495-6d67-4efb-bf11-4ae23f60f9ad", sourceLabel: "Official investor-relations filing" },
  ] },
  { id: "browserstack", name: "BrowserStack", description: "A software testing platform for websites and mobile applications.", website: "https://www.browserstack.com", industry: "Developer tools", productDescription: "Cloud testing products for cross-browser and device compatibility.", productTags: ["developer tools", "software testing", "automation", "SaaS"], sourceUrl: "https://www.browserstack.com/company", sourceLabel: "Official company and leadership page", additionalSources: [
    { url: "https://www.browserstack.com/certificates/ur/ISO_27001_Certificate_Browserstack_Software_Private_Limited_-_ISO_27001_Certificate.pdf", label: "Company-hosted ISO certificate", factScope: "Mumbai registered company address; not treated as verified headquarters" },
  ], founders: [
    { id: "ritesh-arora", fullName: "Ritesh Arora", position: "Co-founder and CEO", background: "Co-founded BrowserStack after identifying a cross-browser testing problem; studied computer science at IIT Bombay.", expertiseTags: ["software testing", "developer tools", "engineering"], education: "Computer Science, IIT Bombay", sourceUrl: "https://www.browserstack.com/company/leadership/ritesh-arora", sourceLabel: "Official founder biography" },
    { id: "nakul-aggarwal", fullName: "Nakul Aggarwal", position: "Co-founder and CTO", background: "Co-founded BrowserStack; leads technology strategy and vision.", expertiseTags: ["software testing", "developer tools", "technology"], sourceUrl: "https://www.browserstack.com/company", sourceLabel: "Official leadership profile" },
  ] },
  { id: "zoho", name: "Zoho", description: "A privately held business software company building cloud applications.", website: "https://www.zoho.com", industry: "SaaS", headquarters: "Chennai, India", productDescription: "A broad suite of cloud software for business, collaboration and productivity.", productTags: ["SaaS", "business software", "developer tools", "product engineering"], sourceUrl: "https://www.zoho.com/ourstory.html", sourceLabel: "Official company story", additionalSources: [
    { url: "https://www.zoho.com/contactus.html", label: "Official office locations", factScope: "Published Chennai office location" },
  ], founders: [
    { id: "sridhar-vembu", fullName: "Sridhar Vembu", position: "Co-founder and Chief Scientist", background: "Co-founded Zoho and describes software creation as a craft built through small teams and long-term product refinement.", expertiseTags: ["software development", "SaaS", "product engineering"], sourceUrl: "https://www.zoho.com/ourstory.html", sourceLabel: "Official co-founder profile" },
  ] },
  { id: "sarvam-ai", name: "Sarvam AI", description: "An India-built full-stack AI platform with models and tools for local needs.", website: "https://www.sarvam.ai", industry: "Artificial intelligence", stage: "Series B (first close announced 2026)", headquarters: "Bengaluru, India", productDescription: "Foundational AI components, models and applications for developers, enterprises and public use cases in India.", productTags: ["AI", "language models", "developer tools", "India"], sourceUrl: "https://www.sarvam.ai/about-us", sourceLabel: "Official company and founder page", founders: [
    { id: "vivek-raghavan", fullName: "Vivek Raghavan", position: "Co-founder", background: "Co-founded Sarvam; the company profile notes prior work building India's digital public infrastructure.", expertiseTags: ["digital public infrastructure", "AI", "India"], sourceUrl: "https://www.sarvam.ai/about-us", sourceLabel: "Official founder profile" },
    { id: "pratyush-kumar", fullName: "Pratyush Kumar", position: "Co-founder", background: "Co-founded Sarvam and has led open-source AI work across Indian languages.", expertiseTags: ["AI", "language technology", "open source"], sourceUrl: "https://www.sarvam.ai/about-us", sourceLabel: "Official founder profile" },
  ] },
  { id: "uniphore", name: "Uniphore", description: "An enterprise AI company with roots in India and global operations.", website: "https://www.uniphore.com", industry: "Artificial intelligence", headquarters: "Palo Alto, United States; India offices", productDescription: "Enterprise AI orchestration combining data, knowledge, models and agents.", productTags: ["AI", "enterprise software", "voice AI", "automation"], sourceUrl: "https://www.uniphore.com/board-of-directors/", sourceLabel: "Official board and leadership page", founders: [
    { id: "umesh-sachdev", fullName: "Umesh Sachdev", position: "CEO and Co-founder", background: "Co-founded Uniphore; his official profile lists patents across federated AI, speech recognition and voice biometrics.", expertiseTags: ["AI", "speech recognition", "voice biometrics"], sourceUrl: "https://www.uniphore.com/board-of-directors/", sourceLabel: "Official founder biography" },
    { id: "ravi-saraogi", fullName: "Ravi Saraogi", position: "Co-founder and President, APAC", background: "Co-founded Uniphore and leads sales and delivery across APAC.", expertiseTags: ["enterprise software", "APAC", "sales and delivery"], sourceUrl: "https://www.uniphore.com/board-of-directors/", sourceLabel: "Official founder biography" },
  ] },
  { id: "skyroot", name: "Skyroot Aerospace", description: "A Hyderabad aerospace company developing small-satellite launch services.", website: "https://skyroot.in", industry: "Aerospace", headquarters: "Hyderabad, India", productDescription: "On-demand launch services for small satellites with the Vikram-series launch vehicles.", productTags: ["aerospace", "space", "hardware", "deeptech"], sourceUrl: "https://skyroot.in/about-skyroot", sourceLabel: "Official company history and leadership", additionalSources: [
    { url: "https://www.inspace.gov.in/sys_attachment.do?sys_id=9edfb79487451250d66165350cbb3529&sysparm_viewer_id=792313e387e1b550de76a8660cbb357e&sysparm_viewer_table=kb_knowledge", label: "IN-SPACe company profile", factScope: "Independent Indian space regulator profile and launch vehicle context" },
  ], founders: [
    { id: "pawan-chandana", fullName: "Pawan Kumar Chandana", position: "CEO and Co-founder", background: "Co-founded Skyroot after working as a rocket scientist at ISRO.", expertiseTags: ["aerospace", "rocketry", "engineering"], priorCompany: "ISRO", sourceUrl: "https://www.inspace.gov.in/sys_attachment.do?sys_id=9edfb79487451250d66165350cbb3529&sysparm_viewer_id=792313e387e1b550de76a8660cbb357e&sysparm_viewer_table=kb_knowledge", sourceLabel: "IN-SPACe company profile" },
    { id: "naga-bharath-daka", fullName: "Naga Bharath Daka", position: "Co-founder", background: "Co-founded Skyroot after working as a scientist at ISRO.", expertiseTags: ["aerospace", "rocketry", "engineering"], priorCompany: "ISRO", sourceUrl: "https://www.inspace.gov.in/sys_attachment.do?sys_id=9edfb79487451250d66165350cbb3529&sysparm_viewer_id=792313e387e1b550de76a8660cbb357e&sysparm_viewer_table=kb_knowledge", sourceLabel: "IN-SPACe company profile" },
  ] },
];
