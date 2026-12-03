/* =====================================================================
   HireSense — analysis core (pure, no DOM / no browser APIs).
   Shared by the main page (loaded via <script src="analysis-core.js">)
   and by analysis-worker.js (via importScripts), so the same math runs
   on the main thread and in a Web Worker. TRACEN: heavy work off the
   main thread; the worker is the async path, the page falls back to
   synchronous runAnalysis if Workers are unavailable or error.
   Data: TAXONOMY / SKILLS / CATEGORIES / JOB_ROLES / LEVELS.
   Pure functions: detectSkills, semanticSimilarity, computeJobMatches,
   computeATS, detectExperience, wordCount, runAnalysis (+ escRe,
   STOPWORDS, tokenize helpers). Do not add DOM access here.
   ===================================================================== */

/* ---------------- Skills taxonomy (199 skills, 18 categories) ----------------
   [name, category, aliases, resourceTitle, resourceUrl] */
var TAXONOMY = [
  /* Languages */
  ["Python","Languages",["python3","py"],["Python Tutorial — docs.python.org","https://docs.python.org/3/tutorial/"]],
  ["Java","Languages",["core java","java se"],["Java Tutorials — dev.java","https://dev.java/learn/"]],
  ["JavaScript","Languages",["js","ecmascript","es6"],["JavaScript Guide — MDN","https://developer.mozilla.org/en-US/docs/Web/JavaScript"]],
  ["TypeScript","Languages",["ts"],["TypeScript Handbook","https://www.typescriptlang.org/docs/"]],
  ["C","Languages",["c language","ansi c"],["C Reference — cppreference","https://en.cppreference.com/w/c"]],
  ["C++","Languages",["cpp","c plus plus"],["C++ Reference — cppreference","https://en.cppreference.com/w/cpp"]],
  ["C#","Languages",["csharp","c sharp",".net","dotnet"],["C# Docs — Microsoft Learn","https://learn.microsoft.com/en-us/dotnet/csharp/"]],
  ["Go","Languages",["golang"],["Go Learn — go.dev","https://go.dev/learn/"]],
  ["Rust","Languages",["rustlang"],["The Rust Book","https://doc.rust-lang.org/book/"]],
  ["Kotlin","Languages",[],["Kotlin Docs","https://kotlinlang.org/docs/home.html"]],
  ["Swift","Languages",["swiftui"],["Swift Book — docs.swift.org","https://docs.swift.org/swift-book/"]],
  ["PHP","Languages",[],["PHP Manual","https://www.php.net/manual/en/"]],
  ["Ruby","Languages",["ruby on rails","rails"],["Ruby Documentation","https://www.ruby-lang.org/en/documentation/"]],
  ["R","Languages",["r language","rstudio"],["R Documentation — r-project.org","https://www.r-project.org/other-docs.html"]],
  ["Scala","Languages",[],["Scala Docs","https://docs.scala-lang.org/"]],
  ["HTML","Languages",["html5"],["HTML — MDN","https://developer.mozilla.org/en-US/docs/Web/HTML"]],
  ["CSS","Languages",["css3"],["CSS — MDN","https://developer.mozilla.org/en-US/docs/Web/CSS"]],
  ["MATLAB","Languages",[],["MATLAB Help Center","https://www.mathworks.com/help/matlab/"]],
  /* Data & AI */
  ["Machine Learning","Data & AI",["ml","machine-learning"],["ML Crash Course — Google","https://developers.google.com/machine-learning/crash-course"]],
  ["Deep Learning","Data & AI",["dl","neural networks","neural network"],["DeepLearning.AI","https://www.deeplearning.ai/"]],
  ["TensorFlow","Data & AI",["tf","keras tensorflow"],["TensorFlow Learn","https://www.tensorflow.org/learn"]],
  ["PyTorch","Data & AI",["torch"],["PyTorch Tutorials","https://pytorch.org/tutorials/"]],
  ["scikit-learn","Data & AI",["sklearn","scikit learn"],["scikit-learn Getting Started","https://scikit-learn.org/stable/getting_started.html"]],
  ["Pandas","Data & AI",["pandas library"],["Pandas Getting Started","https://pandas.pydata.org/docs/getting_started/"]],
  ["NumPy","Data & AI",["numpy"],["NumPy Learn","https://numpy.org/learn/"]],
  ["Data Analysis","Data & AI",["data analytics","analyzing data","data analyst"],["Pandas User Guide","https://pandas.pydata.org/docs/user_guide/"]],
  ["Statistics","Data & AI",["statistical analysis","stats"],["Statistics — Khan Academy","https://www.khanacademy.org/math/statistics-probability"]],
  ["NLP","Data & AI",["natural language processing","text mining"],["NLP Course — Hugging Face","https://huggingface.co/learn/nlp-course"]],
  ["Computer Vision","Data & AI",["cv","image processing","opencv"],["OpenCV","https://opencv.org/"]],
  ["Apache Spark","Data & AI",["spark","pyspark"],["Spark Documentation","https://spark.apache.org/docs/latest/"]],
  ["Hadoop","Data & AI",["hdfs","mapreduce"],["Hadoop Documentation","https://hadoop.apache.org/docs/"]],
  ["Excel","Data & AI",["microsoft excel","ms excel","spreadsheets"],["Excel Help — Microsoft Support","https://support.microsoft.com/en-us/excel"]],
  ["Power BI","Data & AI",["powerbi","power-bi"],["Power BI Docs — Microsoft Learn","https://learn.microsoft.com/en-us/power-bi/"]],
  ["Tableau","Data & AI",[],["Tableau Training","https://www.tableau.com/learn/training"]],
  ["Data Visualization","Data & AI",["data visualisation","dataviz","data viz"],["Data Visualization — Tableau Learn","https://www.tableau.com/learn/articles/data-visualization"]],
  ["Keras","Data & AI",[],["Keras Getting Started","https://keras.io/getting_started/"]],
  ["Jupyter","Data & AI",["jupyter notebook","jupyterlab"],["Project Jupyter","https://jupyter.org/"]],
  /* Web */
  ["React","Web",["react.js","reactjs"],["React Learn — react.dev","https://react.dev/learn"]],
  ["Angular","Web",["angular.js","angularjs"],["Angular Overview — angular.dev","https://angular.dev/overview"]],
  ["Vue.js","Web",["vue","vuejs"],["Vue Guide","https://vuejs.org/guide/introduction.html"]],
  ["Node.js","Web",["node","nodejs"],["Node.js Learn","https://nodejs.org/en/learn"]],
  ["Express","Web",["express.js","expressjs"],["Express Getting Started","https://expressjs.com/en/starter/installing.html"]],
  ["Django","Web",["django framework"],["Django Tutorial","https://docs.djangoproject.com/en/stable/intro/tutorial01/"]],
  ["Flask","Web",["flask framework"],["Flask Documentation","https://flask.palletsprojects.com/"]],
  ["FastAPI","Web",["fast api"],["FastAPI Tutorial","https://fastapi.tiangolo.com/tutorial/"]],
  ["Spring Boot","Web",["spring","springboot"],["Spring Guides","https://spring.io/guides"]],
  ["REST API","Web",["rest","restful","rest apis","api development"],["HTTP & APIs — MDN","https://developer.mozilla.org/en-US/docs/Web/HTTP"]],
  ["GraphQL","Web",["gql"],["GraphQL Learn","https://graphql.org/learn/"]],
  ["Next.js","Web",["nextjs","next js"],["Next.js Learn","https://nextjs.org/learn"]],
  ["Tailwind CSS","Web",["tailwind","tailwindcss"],["Tailwind CSS Docs","https://tailwindcss.com/docs"]],
  ["Bootstrap","Web",["bootstrap 5"],["Bootstrap Docs","https://getbootstrap.com/docs/"]],
  ["WordPress","Web",["wp"],["WordPress Documentation","https://wordpress.org/documentation/"]],
  ["Redux","Web",["redux toolkit"],["Redux Getting Started","https://redux.js.org/introduction/getting-started"]],
  /* Cloud & DevOps */
  ["AWS","Cloud & DevOps",["amazon web services"],["AWS Training","https://aws.amazon.com/training/"]],
  ["Microsoft Azure","Cloud & DevOps",["azure"],["Azure Training — Microsoft Learn","https://learn.microsoft.com/en-us/training/azure/"]],
  ["Google Cloud","Cloud & DevOps",["gcp","google cloud platform"],["Google Cloud Training","https://cloud.google.com/training"]],
  ["Docker","Cloud & DevOps",["containers","containerization"],["Docker Get Started","https://docs.docker.com/get-started/"]],
  ["Kubernetes","Cloud & DevOps",["k8s"],["Kubernetes Tutorials","https://kubernetes.io/docs/tutorials/"]],
  ["CI/CD","Cloud & DevOps",["cicd","ci cd","continuous integration","continuous delivery"],["What is CI/CD — Red Hat","https://www.redhat.com/en/topics/devops/what-is-ci-cd"]],
  ["Jenkins","Cloud & DevOps",[],["Jenkins Tutorials","https://www.jenkins.io/doc/tutorials/"]],
  ["Git","Cloud & DevOps",["git version control"],["Git Documentation","https://git-scm.com/doc"]],
  ["GitHub","Cloud & DevOps",["github actions"],["GitHub Get Started","https://docs.github.com/en/get-started"]],
  ["Linux","Cloud & DevOps",["ubuntu","unix","shell scripting","bash"],["Ubuntu Tutorials","https://ubuntu.com/tutorials"]],
  ["Terraform","Cloud & DevOps",["iac","infrastructure as code"],["Terraform Tutorials — HashiCorp","https://developer.hashicorp.com/terraform/tutorials"]],
  ["Ansible","Cloud & DevOps",[],["Ansible Documentation","https://docs.ansible.com/"]],
  ["Nginx","Cloud & DevOps",[],["NGINX Docs","https://nginx.org/en/docs/"]],
  ["DevOps","Cloud & DevOps",[],["What is DevOps — AWS","https://aws.amazon.com/devops/what-is-devops/"]],
  /* Databases */
  ["SQL","Databases",["structured query language"],["SQL Tutorial — W3Schools","https://www.w3schools.com/sql/"]],
  ["MySQL","Databases",["my sql"],["MySQL Documentation","https://dev.mysql.com/doc/"]],
  ["PostgreSQL","Databases",["postgres","psql"],["PostgreSQL Documentation","https://www.postgresql.org/docs/"]],
  ["MongoDB","Databases",["mongo","nosql"],["MongoDB Manual","https://www.mongodb.com/docs/"]],
  ["Redis","Databases",[],["Redis Documentation","https://redis.io/docs/latest/"]],
  ["SQLite","Databases",["sqlite3"],["SQLite Documentation","https://www.sqlite.org/docs.html"]],
  ["Oracle Database","Databases",["oracle","oracle db"],["Oracle Database Docs","https://docs.oracle.com/en/database/"]],
  ["Firebase","Databases",["firestore"],["Firebase Documentation","https://firebase.google.com/docs"]],
  ["Elasticsearch","Databases",["elastic search"],["Elasticsearch Guide","https://www.elastic.co/guide/"]],
  ["Cassandra","Databases",["apache cassandra"],["Cassandra Documentation","https://cassandra.apache.org/doc/latest/"]],
  ["DynamoDB","Databases",["dynamo db"],["DynamoDB Developer Guide — AWS","https://docs.aws.amazon.com/dynamodb/"]],
  /* Security */
  ["Cybersecurity","Security",["cyber security","information security","infosec"],["What is Cybersecurity — Cisco","https://www.cisco.com/c/en/us/products/security/what-is-cybersecurity.html"]],
  ["Networking","Security",["computer networks","tcp/ip","network protocols"],["What is Computer Networking — Cisco","https://www.cisco.com/c/en/us/solutions/enterprise-networks/what-is-computer-networking.html"]],
  ["Penetration Testing","Security",["pentesting","pen testing"],["OWASP Testing Guide","https://owasp.org/www-project-web-security-testing-guide/"]],
  ["Ethical Hacking","Security",["ceh"],["Certified Ethical Hacker — EC-Council","https://www.eccouncil.org/programs/certified-ethical-hacker-ceh/"]],
  ["Cryptography","Security",["encryption"],["Cryptography — Khan Academy","https://www.khanacademy.org/computing/computer-science/cryptography"]],
  ["OWASP","Security",["owasp top 10"],["OWASP Top 10","https://owasp.org/Top10/"]],
  ["SOC Operations","Security",["security operations center","soc analyst"],["What is a SOC — Microsoft","https://www.microsoft.com/en-us/security/business/security-101/what-is-a-security-operations-center-soc"]],
  ["Firewalls","Security",["firewall"],["What is a Firewall — Cisco","https://www.cisco.com/c/en/us/products/security/firewalls/what-is-a-firewall.html"]],
  /* Testing */
  ["Selenium","Testing",["selenium webdriver"],["Selenium Documentation","https://www.selenium.dev/documentation/"]],
  ["JUnit","Testing",["junit 5"],["JUnit 5 User Guide","https://junit.org/junit5/docs/current/user-guide/"]],
  ["Pytest","Testing",["py test"],["Pytest Documentation","https://docs.pytest.org/"]],
  ["Jest","Testing",[],["Jest Getting Started","https://jestjs.io/docs/getting-started"]],
  ["Cypress","Testing",["cypress.io"],["Cypress Docs","https://docs.cypress.io/"]],
  ["Manual Testing","Testing",["qa testing","quality assurance","software testing"],["Manual Testing — Guru99","https://www.guru99.com/manual-testing.html"]],
  ["Automation Testing","Testing",["test automation","automated testing"],["Selenium Test Practices","https://www.selenium.dev/documentation/test_practices/"]],
  ["Postman","Testing",["api testing"],["Postman Learning Center","https://learning.postman.com/"]],
  /* Design */
  ["Figma","Design",[],["Figma Help Center","https://help.figma.com/hc/en-us"]],
  ["UI/UX Design","Design",["ui/ux","ux design","ui design","user experience"],["NN/g UX Articles","https://www.nngroup.com/articles/"]],
  ["Adobe XD","Design",["xd"],["Adobe XD Support","https://helpx.adobe.com/support/xd.html"]],
  ["Photoshop","Design",["adobe photoshop"],["Photoshop Support — Adobe","https://helpx.adobe.com/support/photoshop.html"]],
  ["Illustrator","Design",["adobe illustrator"],["Illustrator Support — Adobe","https://helpx.adobe.com/support/illustrator.html"]],
  ["Canva","Design",[],["Canva Design School","https://www.canva.com/designschool/"]],
  ["Wireframing","Design",["wireframes","prototyping"],["Figma Resource Library","https://www.figma.com/resource-library/"]],
  /* Tools */
  ["VS Code","Tools",["visual studio code","vscode"],["VS Code Docs","https://code.visualstudio.com/docs"]],
  ["IntelliJ IDEA","Tools",["intellij"],["IntelliJ IDEA Help","https://www.jetbrains.com/help/idea/"]],
  ["Agile","Tools",["agile methodology"],["Atlassian Agile Guide","https://www.atlassian.com/agile"]],
  ["Scrum","Tools",["scrum master"],["What is Scrum — Scrum.org","https://www.scrum.org/resources/what-scrum-module"]],
  ["Jira","Tools",[],["Jira Guides — Atlassian","https://www.atlassian.com/software/jira/guides"]],
  ["Slack","Tools",[],["Slack Help Center","https://slack.com/help"]],
  ["Microsoft Office","Tools",["ms office","office 365"],["Office Support — Microsoft","https://support.microsoft.com/en-us/office"]],
  ["Notion","Tools",[],["Notion Help Center","https://www.notion.com/help"]],
  /* Soft Skills */
  ["Communication","Soft Skills",["communication skills","verbal communication","written communication"],["Communication Skills — MindTools","https://www.mindtools.com/a4wo118/communication-skills"]],
  ["Leadership","Soft Skills",["leadership skills","team leadership"],["Leadership Skills — MindTools","https://www.mindtools.com/adbxink/leadership-skills"]],
  ["Teamwork","Soft Skills",["team work","collaboration","team player"],["Team Management — MindTools","https://www.mindtools.com/axhp09x/team-management"]],
  ["Problem Solving","Soft Skills",["problem-solving","analytical skills","analytical thinking"],["Problem Solving — MindTools","https://www.mindtools.com/a2j08rt/problem-solving"]],
  ["Time Management","Soft Skills",["time-management"],["Time Management — MindTools","https://www.mindtools.com/aavtwwx/time-management"]],
  ["Critical Thinking","Soft Skills",["critical-thinking"],["Critical Thinking — MindTools","https://www.mindtools.com/aqd9oki/critical-thinking"]],
  ["Adaptability","Soft Skills",["flexibility","adaptable"],["Adaptability — MindTools","https://www.mindtools.com/a8rlo8v/adaptability"]],
  ["Project Management","Soft Skills",["project manager","pmp"],["What is Project Management — PMI","https://www.pmi.org/about/learn-about-pmi/what-is-project-management"]],
  /* Marketing */
  ["Digital Marketing","Marketing",["digital marketing","online marketing","internet marketing"],["Digital Marketing — Google Skillshop","https://skillshop.withgoogle.com/"]],
  ["SEO","Marketing",["seo","search engine optimization","search engine optimisation"],["SEO Starter Guide — Google Search Central","https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]],
  ["Google Ads","Marketing",["google ads","google adwords","ppc","sem","search engine marketing","paid search"],["Google Ads — Google Skillshop","https://skillshop.withgoogle.com/"]],
  ["Social Media Marketing","Marketing",["social media marketing","social media","smm","social media management"],["Meta Blueprint — Facebook Business Learn","https://www.facebook.com/business/learn"]],
  ["Content Marketing","Marketing",["content marketing","content strategy"],["Content Marketing — HubSpot Academy","https://academy.hubspot.com/"]],
  ["Email Marketing","Marketing",["email marketing","email campaigns","mailchimp","newsletter marketing"],["Email Marketing — HubSpot Academy","https://academy.hubspot.com/"]],
  ["Content Writing","Marketing",["content writing","content writer","blog writing","article writing"],["Content Marketing — HubSpot Academy","https://academy.hubspot.com/"]],
  ["Copywriting","Marketing",["copywriting","copywriter","ad copy"],["Copywriting — HubSpot Academy","https://academy.hubspot.com/"]],
  ["Google Analytics","Marketing",["google analytics","ga4","web analytics"],["Google Analytics — Google Skillshop","https://skillshop.withgoogle.com/"]],
  ["Brand Management","Marketing",["brand management","branding","brand strategy"],["Branding — Canva Design School","https://www.canva.com/designschool/"]],
  ["Market Research","Marketing",["market research","marketing research","consumer research"],["Market Research — HubSpot Academy","https://academy.hubspot.com/"]],
  ["Campaign Management","Marketing",["campaign management","marketing campaigns","ad campaigns"],["Digital Marketing — Google Skillshop","https://skillshop.withgoogle.com/"]],
  ["Proofreading","Marketing",["proofreading","editing","content editing","proofreader"],["Purdue Online Writing Lab","https://owl.purdue.edu/owl/general_writing/index.html"]],
  /* Finance & Accounting */
  ["Accounting","Finance & Accounting",["accounting","accountancy","accounts"],["Accounting — AccountingCoach","https://www.accountingcoach.com/"]],
  ["Bookkeeping","Finance & Accounting",["bookkeeping","bookkeeper","book keeping"],["Bookkeeping — AccountingCoach","https://www.accountingcoach.com/bookkeeping/explanation/introduction-to-bookkeeping"]],
  ["Tally","Finance & Accounting",["tally","tally prime","tally erp","tallyprime"],["TallyPrime — Tally Solutions","https://tallysolutions.com/tally/tally-prime/"]],
  ["GST","Finance & Accounting",["gst","goods and services tax"],["GST Portal — Government of India","https://www.gst.gov.in/"]],
  ["Taxation","Finance & Accounting",["taxation","income tax","tax filing","tds"],["Income Tax Department — India","https://www.incometax.gov.in/"]],
  ["Financial Reporting","Finance & Accounting",["financial reporting","financial statements","balance sheet","profit and loss"],["IFRS Standards","https://www.ifrs.org/"]],
  ["Auditing","Finance & Accounting",["auditing","audit","internal audit"],["ICAI — Institute of Chartered Accountants of India","https://www.icai.org/"]],
  ["Budgeting","Finance & Accounting",["budgeting","budget management","financial planning"],["Finance — Khan Academy","https://www.khanacademy.org/economics-finance-domain/core-finance"]],
  ["Invoicing","Finance & Accounting",["invoicing","billing","invoice generation"],["Bookkeeping — AccountingCoach","https://www.accountingcoach.com/bookkeeping/explanation/introduction-to-bookkeeping"]],
  ["Payroll","Finance & Accounting",["payroll","payroll processing","salary processing"],["Payroll — Tally Solutions","https://tallysolutions.com/"]],
  ["Financial Analysis","Finance & Accounting",["financial analysis","financial modelling","financial modeling"],["Finance — Khan Academy","https://www.khanacademy.org/economics-finance-domain/core-finance"]],
  ["Accounts Payable","Finance & Accounting",["accounts payable","accounts receivable","payables","receivables"],["Accounting — AccountingCoach","https://www.accountingcoach.com/"]],
  ["Banking","Finance & Accounting",["banking","bank operations","retail banking"],["Reserve Bank of India","https://www.rbi.org.in/"]],
  ["Finance","Finance & Accounting",["finance","financial services","corporate finance"],["Finance — Khan Academy","https://www.khanacademy.org/economics-finance-domain/core-finance"]],
  ["Regulatory Compliance","Finance & Accounting",["compliance","kyc","regulatory compliance","aml"],["Reserve Bank of India","https://www.rbi.org.in/"]],
  /* HR & People */
  ["Human Resources","HR & People",["hr","human resource","human resources","human resource management"],["SHRM — Society for Human Resource Management","https://www.shrm.org/"]],
  ["Recruitment","HR & People",["recruitment","hiring","talent acquisition","recruiter","sourcing candidates"],["SHRM — Talent Acquisition","https://www.shrm.org/topics-tools/topics/talent-acquisition"]],
  ["Onboarding","HR & People",["onboarding","employee onboarding","induction"],["SHRM — Onboarding","https://www.shrm.org/topics-tools/topics/onboarding"]],
  ["Employee Relations","HR & People",["employee relations","grievance handling"],["SHRM — Employee Relations","https://www.shrm.org/topics-tools/topics/employee-relations"]],
  ["Performance Management","HR & People",["performance management","performance appraisal","appraisals"],["SHRM — Performance Management","https://www.shrm.org/topics-tools/topics/performance-management"]],
  ["Employee Engagement","HR & People",["employee engagement","employee retention"],["SHRM — Employee Engagement & Retention","https://www.shrm.org/topics-tools/topics/employee-engagement-retention"]],
  /* Sales & Support */
  ["Sales","Sales & Support",["sales","selling","sales executive"],["Sales Training — HubSpot Academy","https://academy.hubspot.com/"]],
  ["Business Development","Sales & Support",["business development","bde"],["Business Development — HubSpot Academy","https://academy.hubspot.com/"]],
  ["Lead Generation","Sales & Support",["lead generation","lead gen","prospecting"],["Lead Generation — HubSpot Academy","https://academy.hubspot.com/"]],
  ["Negotiation","Sales & Support",["negotiation","negotiation skills","negotiating"],["Negotiation Skills — MindTools","https://www.mindtools.com/az2nm1y/negotiation-skills"]],
  ["Customer Service","Sales & Support",["customer service","customer support","customer care","client support","help desk"],["Customer Service — MindTools","https://www.mindtools.com/axt6oxu/customer-service"]],
  ["CRM","Sales & Support",["crm","customer relationship management","salesforce","hubspot crm","zoho crm"],["Salesforce Trailhead","https://trailhead.salesforce.com/"]],
  ["Telecalling","Sales & Support",["telecalling","telesales","telecaller","cold calling","outbound calling"],["Sales Training — HubSpot Academy","https://academy.hubspot.com/"]],
  ["Client Relations","Sales & Support",["client relations","client relationship","relationship management","account management"],["Customer Service — MindTools","https://www.mindtools.com/axt6oxu/customer-service"]],
  ["Retail Sales","Sales & Support",["retail sales","retail","store sales","showroom sales"],["Sales Training — HubSpot Academy","https://academy.hubspot.com/"]],
  /* Operations */
  ["Operations Management","Operations",["operations management","operations","ops management","operations executive"],["Operations — MindTools","https://www.mindtools.com/"]],
  ["Data Entry","Operations",["data entry","data entry operator","data processing"],["Excel Help — Microsoft Support","https://support.microsoft.com/en-us/excel"]],
  ["Office Administration","Operations",["office administration","administration","admin","administrative","office admin","admin executive"],["Office Support — Microsoft","https://support.microsoft.com/en-us/office"]],
  ["Logistics","Operations",["logistics","logistics management","freight","dispatch"],["ASCM — Supply Chain Management","https://www.ascm.org/"]],
  ["Supply Chain","Operations",["supply chain","supply chain management","scm"],["ASCM — Supply Chain Management","https://www.ascm.org/"]],
  ["Inventory Management","Operations",["inventory management","inventory","stock management","warehouse management"],["ASCM — Supply Chain Management","https://www.ascm.org/"]],
  ["Vendor Management","Operations",["vendor management","vendor relations","procurement","purchase management"],["ASCM — Supply Chain Management","https://www.ascm.org/"]],
  ["Event Planning","Operations",["event planning","event management","event manager","event coordination"],["Event Management — MindTools","https://www.mindtools.com/"]],
  ["Documentation","Operations",["documentation","record keeping","filing"],["Word Help — Microsoft Support","https://support.microsoft.com/en-us/word"]],
  ["Typing","Operations",["typing","typing speed","typist"],["Typing.com — Learn Typing","https://www.typing.com/"]],
  ["Scheduling","Operations",["scheduling","calendar management","appointment scheduling"],["Time Management — MindTools","https://www.mindtools.com/aavtwwx/time-management"]],
  /* Healthcare */
  ["Healthcare","Healthcare",["healthcare","health care","medical care"],["World Health Organization","https://www.who.int/"]],
  ["Nursing","Healthcare",["nursing","nurse","staff nurse","registered nurse"],["International Council of Nurses","https://www.icn.ch/"]],
  ["Patient Care","Healthcare",["patient care","patient handling","bedside care"],["World Health Organization","https://www.who.int/"]],
  ["Medical Terminology","Healthcare",["medical terminology","medical terms"],["Health & Medicine — Khan Academy","https://www.khanacademy.org/science/health-and-medicine"]],
  ["First Aid","Healthcare",["first aid","cpr","emergency care"],["First Aid — American Red Cross","https://www.redcross.org/take-a-class/first-aid"]],
  ["Medical Records","Healthcare",["medical records","medical documentation","clinical documentation","emr","ehr"],["World Health Organization","https://www.who.int/"]],
  ["Pharmacy","Healthcare",["pharmacy","pharmacist","pharmaceutical"],["World Health Organization","https://www.who.int/"]],
  ["Hospital Administration","Healthcare",["hospital administration","hospital management","healthcare administration"],["World Health Organization","https://www.who.int/"]],
  /* Education */
  ["Teaching","Education",["teaching","teacher","tutor","tutoring"],["Khan Academy","https://www.khanacademy.org/"]],
  ["Training","Education",["training","trainer","corporate training","training delivery"],["ATD — Talent Development","https://www.td.org/"]],
  ["Curriculum Development","Education",["curriculum development","curriculum design","course design"],["Khan Academy","https://www.khanacademy.org/"]],
  ["Lesson Planning","Education",["lesson planning","lesson plans"],["Khan Academy","https://www.khanacademy.org/"]],
  ["Classroom Management","Education",["classroom management","class management"],["Khan Academy","https://www.khanacademy.org/"]],
  ["Mentoring","Education",["mentoring","mentor","coaching"],["Mentoring — MindTools","https://www.mindtools.com/"]],
  ["Student Assessment","Education",["student assessment","assessment","grading","exam evaluation"],["Khan Academy","https://www.khanacademy.org/"]],
  /* Business */
  ["Business Analysis","Business",["business analysis","business analyst","business analytics"],["IIBA — Business Analysis","https://www.iiba.org/"]],
  ["Stakeholder Management","Business",["stakeholder management","stakeholder engagement"],["What is Project Management — PMI","https://www.pmi.org/about/learn-about-pmi/what-is-project-management"]],
  ["Requirement Gathering","Business",["requirement gathering","requirements analysis","requirement elicitation"],["IIBA — Business Analysis","https://www.iiba.org/"]],
  ["Process Improvement","Business",["process improvement","process optimization","process optimisation","business process"],["Process Improvement — MindTools","https://www.mindtools.com/"]],
  ["Presentation Skills","Business",["presentation skills","presentations","public speaking"],["Presentation Skills — MindTools","https://www.mindtools.com/"]],
  /* Design — non-tech additions */
  ["Graphic Design","Design",["graphic design","graphic designer","graphic designing"],["Canva Design School","https://www.canva.com/designschool/"]],
  ["Video Editing","Design",["video editing","video editor","video production"],["Premiere Pro Support — Adobe","https://helpx.adobe.com/support/premiere-pro.html"]],
  ["Adobe Premiere Pro","Design",["premiere pro","adobe premiere"],["Premiere Pro Support — Adobe","https://helpx.adobe.com/support/premiere-pro.html"]],
  ["Adobe After Effects","Design",["after effects","adobe after effects","motion graphics"],["After Effects Support — Adobe","https://helpx.adobe.com/support/after-effects.html"]],
  /* Tools — non-tech additions */
  ["Microsoft Word","Tools",["ms word","microsoft word","word"],["Word Help — Microsoft Support","https://support.microsoft.com/en-us/word"]],
  ["Microsoft PowerPoint","Tools",["powerpoint","ms powerpoint","microsoft powerpoint","ppt"],["PowerPoint Help — Microsoft Support","https://support.microsoft.com/en-us/powerpoint"]],
  /* Soft Skills — non-tech additions */
  ["Interpersonal Skills","Soft Skills",["interpersonal skills","interpersonal communication","people skills"],["Interpersonal Skills — MindTools","https://www.mindtools.com/"]],
  ["Attention to Detail","Soft Skills",["attention to detail","detail oriented","detail-oriented"],["MindTools","https://www.mindtools.com/"]]
];
var SKILLS = TAXONOMY.map(function(t){
  return { name:t[0], cat:t[1], aliases:t[2].concat([t[0].toLowerCase()]), resTitle:t[3][0], resUrl:t[3][1] };
});
var CATEGORIES = ["Languages","Data & AI","Web","Cloud & DevOps","Databases","Security","Testing","Design","Tools","Soft Skills","Marketing","Finance & Accounting","HR & People","Sales & Support","Operations","Healthcare","Education","Business"];

/* ---------------- Job library — roles matched against the resume alone ----------------
   Required skills use taxonomy skill names, so detection stays consistent. */
var JOB_ROLES = [
  { title:"Data Scientist", desc:"Builds statistical and machine-learning models from data, runs experiments, and turns findings into product and business decisions.",
    skills:["Python","Machine Learning","Statistics","Pandas","NumPy","scikit-learn","SQL","Data Visualization","Jupyter","Data Analysis"] },
  { title:"Machine Learning Engineer", desc:"Designs, trains and ships machine-learning models into production systems, and keeps them accurate and fast at scale.",
    skills:["Python","Machine Learning","Deep Learning","TensorFlow","PyTorch","scikit-learn","NumPy","Docker","REST API","Git"] },
  { title:"AI Engineer", desc:"Builds AI-powered features and products — language, vision and predictive models — and integrates them into real applications.",
    skills:["Python","Deep Learning","Machine Learning","TensorFlow","PyTorch","NLP","Computer Vision","NumPy","Docker","FastAPI"] },
  { title:"Data Analyst", desc:"Queries and cleans data, builds dashboards and reports, and answers business questions with clear, visual analysis.",
    skills:["SQL","Excel","Python","Pandas","Data Analysis","Data Visualization","Power BI","Tableau","Statistics","Communication"] },
  { title:"Backend Developer", desc:"Builds the server side of applications — APIs, business logic and database layers that the frontend depends on.",
    skills:["Python","Django","Flask","FastAPI","REST API","PostgreSQL","SQL","Docker","Git","Redis"] },
  { title:"Frontend Developer", desc:"Builds the user-facing side of web apps — responsive interfaces, components and interactions in the browser.",
    skills:["JavaScript","TypeScript","React","HTML","CSS","Next.js","Tailwind CSS","Redux","Git","Jest"] },
  { title:"Full Stack Developer", desc:"Works across the whole web stack — frontend interfaces, backend APIs and databases — to ship complete features end to end.",
    skills:["JavaScript","React","Node.js","Express","HTML","CSS","REST API","MongoDB","SQL","Git"] },
  { title:"Software Engineer", desc:"Designs, builds and maintains software systems in a team — writing tested, reviewed code and shipping it in agile cycles.",
    skills:["Java","Python","SQL","Git","GitHub","REST API","Agile","Scrum","Problem Solving","Linux"] },
  { title:"DevOps Engineer", desc:"Owns cloud infrastructure and delivery pipelines — automating builds, deployments, monitoring and scaling.",
    skills:["AWS","Docker","Kubernetes","Terraform","CI/CD","Jenkins","Linux","Git","Nginx","Python"] },
  { title:"Cloud Engineer", desc:"Designs and runs cloud infrastructure — networks, compute and storage — keeping services secure, reliable and cost-aware.",
    skills:["AWS","Microsoft Azure","Google Cloud","Terraform","Docker","Kubernetes","Linux","Networking","CI/CD","Python"] },
  { title:"Cybersecurity Analyst", desc:"Monitors systems for threats, tests defenses, and responds to security incidents before they become breaches.",
    skills:["Cybersecurity","Networking","Penetration Testing","OWASP","Linux","Firewalls","SOC Operations","Cryptography","Python","Ethical Hacking"] },
  { title:"UI/UX Designer", desc:"Researches users and designs interfaces — wireframes, prototypes and polished screens that are easy and pleasant to use.",
    skills:["Figma","UI/UX Design","Wireframing","Adobe XD","Photoshop","Illustrator","Canva","Communication","Problem Solving","CSS"] },
  /* ---- Non-tech roles — ranked together with the tech roles above ---- */
  { title:"Digital Marketing Executive", field:"Non-Tech", desc:"Plans and runs online campaigns across search, social media and email to grow traffic, leads and sales, and measures what works.",
    skills:["Digital Marketing","SEO","Social Media Marketing","Content Marketing","Email Marketing","Google Analytics","Google Ads","Content Writing","Campaign Management","Communication"] },
  { title:"Social Media Manager", field:"Non-Tech", desc:"Owns a brand's social channels — planning content, designing posts, running campaigns and growing an engaged audience.",
    skills:["Social Media Marketing","Content Writing","Digital Marketing","Canva","Graphic Design","SEO","Campaign Management","Communication","Video Editing","Brand Management"] },
  { title:"Content Writer", field:"Non-Tech", desc:"Writes clear, engaging articles, blogs, web pages and marketing copy that rank on search engines and hold a reader's attention.",
    skills:["Content Writing","Copywriting","SEO","Content Marketing","Proofreading","Communication","Microsoft Word","Market Research","Social Media Marketing","Digital Marketing"] },
  { title:"HR Executive / Recruiter", field:"Non-Tech", desc:"Hires and looks after people — sourcing candidates, running interviews and onboarding, handling payroll and keeping employees engaged.",
    skills:["Human Resources","Recruitment","Onboarding","Employee Relations","Communication","Payroll","Performance Management","Microsoft Office","Negotiation","Training"] },
  { title:"Accountant / Finance Executive", field:"Non-Tech", desc:"Maintains the books, files taxes, prepares financial reports and keeps a company's day-to-day money accurate and compliant.",
    skills:["Accounting","Bookkeeping","Tally","GST","Taxation","Excel","Financial Reporting","Invoicing","Auditing","Finance"] },
  { title:"Banking Associate", field:"Non-Tech", desc:"Serves bank customers, processes accounts and transactions, handles KYC and compliance, and explains banking and finance products.",
    skills:["Banking","Finance","Accounting","Customer Service","Communication","Excel","Data Entry","Financial Reporting","Sales","Regulatory Compliance"] },
  { title:"Financial Advisor", field:"Non-Tech", desc:"Advises clients on savings, insurance and investments, builds trusted relationships and keeps advice within regulatory rules.",
    skills:["Finance","Banking","Sales","Financial Analysis","Communication","Negotiation","Client Relations","CRM","Regulatory Compliance","Financial Reporting"] },
  { title:"Sales Executive", field:"Non-Tech", desc:"Finds prospects, pitches products, negotiates and closes deals — turning leads into customers and customers into repeat business.",
    skills:["Sales","Negotiation","Communication","Lead Generation","CRM","Business Development","Customer Service","Presentation Skills","Market Research","Client Relations"] },
  { title:"Retail Sales Executive", field:"Non-Tech", desc:"Sells in a store or showroom — helping walk-in customers, managing stock and billing, and hitting daily sales targets.",
    skills:["Retail Sales","Sales","Customer Service","Inventory Management","Communication","Negotiation","CRM","Excel","Invoicing","Client Relations"] },
  { title:"Customer Support Executive", field:"Non-Tech", desc:"Helps customers by phone, email and chat — resolving issues patiently, logging tickets in a CRM and keeping customers happy.",
    skills:["Customer Service","Communication","CRM","Problem Solving","Data Entry","Microsoft Office","Interpersonal Skills","Telecalling","Typing","Attention to Detail"] },
  { title:"Business Analyst", field:"Business", desc:"Bridges business teams and delivery teams — gathering requirements, analysing data and processes, and documenting what needs to change.",
    skills:["Business Analysis","Excel","SQL","Data Analysis","Communication","Requirement Gathering","Stakeholder Management","Process Improvement","Presentation Skills","Project Management"] },
  { title:"Operations Executive", field:"Non-Tech", desc:"Keeps daily business operations running — coordinating teams, stock, vendors and paperwork so nothing slips through the cracks.",
    skills:["Operations Management","Excel","Data Entry","Inventory Management","Logistics","Supply Chain","Vendor Management","Communication","Microsoft Office","Documentation"] },
  { title:"Logistics & Supply Chain Executive", field:"Non-Tech", desc:"Moves goods from supplier to customer — planning dispatch, tracking shipments, managing warehouses, stock and vendors.",
    skills:["Logistics","Supply Chain","Inventory Management","Vendor Management","Operations Management","Excel","Data Entry","Communication","Negotiation","Documentation"] },
  { title:"Admin Executive", field:"Non-Tech", desc:"Runs the office — records, correspondence, schedules, supplies and facilities — so the rest of the team can focus on their work.",
    skills:["Office Administration","Data Entry","Microsoft Office","Microsoft Word","Excel","Communication","Documentation","Typing","Time Management","Customer Service"] },
  { title:"Front Desk Executive", field:"Non-Tech", desc:"The first face of the office — greeting visitors, answering calls, booking appointments and keeping front-desk records in order.",
    skills:["Customer Service","Communication","Office Administration","Data Entry","Microsoft Office","Scheduling","Telecalling","Interpersonal Skills","Typing","Documentation"] },
  { title:"Data Entry Operator", field:"Non-Tech", desc:"Enters, updates and checks data in spreadsheets and systems — fast, accurate typing and a sharp eye for errors.",
    skills:["Data Entry","Typing","Excel","Microsoft Word","Microsoft Office","Documentation","Attention to Detail","Office Administration","Communication","Scheduling"] },
  { title:"Teacher / Trainer", field:"Non-Tech", desc:"Plans lessons, teaches students or trainees in a classroom or online, assesses progress and keeps learners motivated.",
    skills:["Teaching","Training","Communication","Lesson Planning","Classroom Management","Curriculum Development","Presentation Skills","Mentoring","Microsoft PowerPoint","Student Assessment"] },
  { title:"Graphic Designer", field:"Non-Tech", desc:"Designs posters, social media creatives, logos and marketing material — and edits video — that make a brand look professional.",
    skills:["Graphic Design","Photoshop","Illustrator","Canva","Figma","Video Editing","Adobe Premiere Pro","Adobe After Effects","UI/UX Design","Communication"] },
  { title:"Nurse / Healthcare Professional", field:"Non-Tech", desc:"Cares for patients in hospitals and clinics — monitoring health, assisting doctors, keeping medical records and supporting recovery.",
    skills:["Healthcare","Nursing","Patient Care","Medical Terminology","First Aid","Medical Records","Communication","Pharmacy","Hospital Administration","Interpersonal Skills"] },
  { title:"Event Manager", field:"Non-Tech", desc:"Plans and runs events end to end — budgets, venues, vendors and promotion — so everything happens on time and on budget.",
    skills:["Event Planning","Project Management","Communication","Negotiation","Vendor Management","Budgeting","Social Media Marketing","Presentation Skills","Time Management","Leadership"] }
];
function computeJobMatches(resumeSkills){
  var have = {};
  (resumeSkills||[]).forEach(function(s){ have[s.name] = 1; });
  return JOB_ROLES.map(function(role){
    var matched = role.skills.filter(function(n){ return have[n]; });
    var missing = role.skills.filter(function(n){ return !have[n]; });
    return { title:role.title, desc:role.desc, field:role.field || "Tech", required:role.skills.slice(), matched:matched, missing:missing,
             pct: role.skills.length ? Math.round(matched.length / role.skills.length * 100) : 0 };
  }).sort(function(a,b){ return (b.pct - a.pct) || (b.matched.length - a.matched.length); });
}

function escRe(s){ return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function wordCount(text){ var m = String(text||"").trim().match(/\S+/g); return m ? m.length : 0; }

/* ---------------- Skill detection ---------------- */
function detectSkills(text){
  var found = [];
  if(!text) return found;
  var hay = " " + String(text).toLowerCase().replace(/\s+/g," ") + " ";
  SKILLS.forEach(function(skill){
    for(var i=0;i<skill.aliases.length;i++){
      var a = skill.aliases[i].toLowerCase();
      var re = new RegExp("(?<![a-z0-9+#])" + escRe(a) + "(?![a-z0-9+#])");
      if(re.test(hay)){ found.push(skill); break; }
    }
  });
  return found;
}

/* ---------------- TF-IDF cosine similarity ---------------- */
var STOPWORDS = {};
("a an the and or of to in for on with at by from as is are was were be been being have has had do does did will would shall should can could may might must i you he she it we they this that these those am an the my your his her its our their me him us them what which who whom when where why how all any both each few more most other some such no nor not only own same so than too very just about into over under again further then once here there out up down off above below between through during before after".split(" ")).forEach(function(w){ STOPWORDS[w]=1; });
function tokenize(text){
  return String(text||"").toLowerCase().replace(/[^a-z0-9+#.\s-]/g," ").split(/\s+/).filter(function(w){ return w.length>=2 && !STOPWORDS[w]; });
}
function semanticSimilarity(a, b){
  var ta = tokenize(a), tb = tokenize(b);
  if(!ta.length || !tb.length) return 0;
  var df = {}, vocab = {};
  [ta,tb].forEach(function(toks){
    var seen = {};
    toks.forEach(function(w){ vocab[w]=1; if(!seen[w]){ df[w]=(df[w]||0)+1; seen[w]=1; } });
  });
  function vec(toks){
    var tf = {};
    toks.forEach(function(w){ tf[w]=(tf[w]||0)+1; });
    var v = {}, norm = 0;
    for(var w in tf){
      var idf = Math.log(1 + (2 - (df[w]||0) + 0.5) / ((df[w]||0) + 0.5));
      v[w] = (tf[w]/toks.length) * Math.max(idf, 0.05);
      norm += v[w]*v[w];
    }
    return { v:v, norm:Math.sqrt(norm) };
  }
  var va = vec(ta), vb = vec(tb), dot = 0;
  for(var w in va.v){ if(vb.v[w]) dot += va.v[w]*vb.v[w]; }
  if(!va.norm || !vb.norm) return 0;
  return Math.round(Math.min(1, dot/(va.norm*vb.norm)) * 100);
}

var LEVELS = ["Fresher","Junior","Mid-level","Senior"];

/* ---------------- Experience level detection ---------------- */
function detectExperience(text){
  var raw = String(text || "");
  var t = " " + raw.toLowerCase().replace(/\s+/g," ") + " ";
  var years = null, ev = [];
  var m = t.match(/(\d{1,2})\s*\+?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:work\s+)?(?:experience|exp\b)/);
  if(!m) m = t.match(/(?:experience|exp)\s*(?:of|:)?\s*(\d{1,2})\s*\+?\s*(?:years?|yrs?)/);
  if(m){ years = Math.min(45, parseInt(m[1],10)); ev.push("Resume states “" + m[0].trim() + "”"); }
  if(years === null){
    var yrs = (raw.match(/\b(?:19|20)\d{2}\b/g) || []).map(function(x){ return parseInt(x,10); });
    if(yrs.length >= 2){
      var span = Math.max.apply(null, yrs) - Math.min.apply(null, yrs);
      if(span >= 1 && span <= 40){ years = span; ev.push("Work / education dates span about " + span + " year" + (span>1?"s":"") + " (" + Math.min.apply(null,yrs) + "–" + Math.max.apply(null,yrs) + ")"); }
    }
  }
  var intern = /\bintern(ship)?\b/.test(t), fresherKw = /\bfresher\b/.test(t);
  var seniorKw = /\bsenior\b|\bteam lead\b|\btech lead\b|\bprincipal\b|\bmanager\b/.test(t);
  if(years === null){
    years = 0;
    ev.push((intern || fresherKw) ? "Mentions internship / fresher status, and no years of experience" : "No explicit years of experience or usable date ranges found — treated as entry level");
  } else if(intern && years === 0){ ev.push("Also mentions an internship"); }
  var level = years<=0 ? 0 : years<3 ? 1 : years<6 ? 2 : 3;
  if(seniorKw && years >= 3 && level < 3){ level = Math.max(level, 2); ev.push("Senior / leadership wording detected"); }
  return { years: years, level: level, levelName: LEVELS[level], evidence: ev.join(" · ") + "." };
}

/* ---------------- ATS score ---------------- */
function computeATS(text, stats){
  var words = wordCount(text);
  var checks = [];
  function add(label, status, detail, fix, weight){ checks.push({ label:label, status:status, detail:detail, fix:fix, weight:weight }); }
  var hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
  add("Contact email present", hasEmail?"pass":"fail",
    hasEmail ? "An email address was found — recruiters and ATS parsers can lift it straight into their system." : "No email address found in the resume text.",
    "Add a professional email address in the header of your resume.", 8);
  var hasPhone = /(\+?\d[\d\s()-]{7,}\d)/.test(text);
  add("Phone number present", hasPhone?"pass":"fail",
    hasPhone ? "A phone number was found." : "No phone number found in the resume text.",
    "Add a mobile number (with country code if you apply abroad) next to your email.", 7);
  add("Skills section", /\bskills?\b|\btechnologies\b|\btools\b/i.test(text) ? "pass" : "fail",
    "ATS parsers look for a clearly labelled skills section to extract keywords from.",
    "Add a section titled “Skills” listing your tools and strengths by name.", 8);
  add("Experience section", /\bexperience\b|\bintern(ship)?\b|\bworked\b|\bemployed\b/i.test(text) ? "pass" : "warn",
    "Work or internship experience appears to be mentioned.",
    "Label your work history “Experience” and list each role with dates.", 8);
  add("Education section", /\beducation\b|\bdegree\b|\buniversity\b|\bb\.?e\b|\bb\.?tech\b|\bbachelor/i.test(text) ? "pass" : "warn",
    "Education details appear to be mentioned.",
    "Add an “Education” section with your degree, institution and year.", 7);
  add("Projects or summary section", (/\bprojects?\b/i.test(text) || /\bsummary\b|\bobjective\b|\bprofile\b/i.test(text)) ? "pass" : "warn",
    "Projects and/or a professional summary give parsers more matchable content.",
    "Add a short summary or a Projects section describing what you built or delivered.", 5);
  var n = stats.skillCount;
  add("Keyword richness", n>=10 ? "pass" : n>=6 ? "warn" : "fail",
    n + " skills from the 199-skill taxonomy were detected in your resume.",
    "Name more of your real skills explicitly — generic phrases like “hard worker” do not match ATS keywords.", 12);
  if(stats.jdCov !== null && stats.jdCov !== undefined){
    add("Job-description keyword coverage", stats.jdCov>=70 ? "pass" : stats.jdCov>=40 ? "warn" : "fail",
      "Your resume covers " + stats.jdCov + "% of the skills named in the job description.",
      "Where it is true, mirror the job description's exact skill names in your Skills and Experience sections.", 12);
  } else {
    add("Skill breadth", stats.catCount>=4 ? "pass" : stats.catCount>=2 ? "warn" : "fail",
      "Detected skills span " + stats.catCount + " of the 18 skill categories.",
      "Round out your profile across categories — core skills plus tools, soft skills and domain skills.", 12);
  }
  add("Length", (words>=200 && words<=1200) ? "pass" : (words>=120 && words<=1800) ? "warn" : "fail",
    words.toLocaleString() + " words — 200–1,200 words (about 1–2 pages) is the range ATS systems and recruiters handle best.",
    words<200 ? "Expand thin sections: add bullets under experience and projects describing what you did and the outcome." : "Trim older or less relevant detail so the resume stays close to 1–2 pages.", 10);
  var sents = String(text).split(/[.!?\n]+/).map(function(s){ return s.trim(); }).filter(function(s){ return wordCount(s) >= 4; });
  var avg = sents.length ? Math.round(sents.reduce(function(a,s){ return a + wordCount(s); }, 0) / sents.length) : words;
  add("Readability — sentence length", avg<=22 ? "pass" : avg<=30 ? "warn" : "fail",
    "Your lines average about " + avg + " words — short lines parse and scan better.",
    "Split long sentences into short bullets, one idea per line.", 10);
  var bullets = (String(text).match(/^\s*[•\-*▪◦]/gm) || []).length;
  add("Bullet-point structure", bullets>=5 ? "pass" : bullets>=1 ? "warn" : "fail",
    bullets + " bullet-style lines detected.",
    "Rewrite experience and projects as bullet points instead of paragraphs.", 8);
  var quant = /(\d+\s?%|₹\s?\d|\$\s?\d|\d+\s*(?:lakh|crore|users|customers|clients|students|projects|members|orders|sales))/i.test(text);
  add("Quantified achievements", quant ? "pass" : "warn",
    quant ? "Numbers and measurable results were found — they make achievements readable for machines and humans alike." : "No measurable results (%, counts, money, scale) were spotted.",
    "Add true numbers to your bullets — % improved, team size, users served, time or cost saved.", 9);
  var link = /linkedin\.com|github\.com|https?:\/\/|www\./i.test(text);
  add("Profile / portfolio link", link ? "pass" : "warn",
    link ? "A web link (LinkedIn, GitHub or portfolio) was found." : "No LinkedIn, GitHub or portfolio link found.",
    "Add your LinkedIn profile URL (and GitHub / portfolio where relevant).", 6);
  var total = 0, got = 0;
  checks.forEach(function(c){ total += c.weight; got += c.weight * (c.status==="pass" ? 1 : c.status==="warn" ? 0.5 : 0); });
  return { score: Math.round(got/total*100), checks: checks };
}

function runAnalysis(resumeText, jdText, fileName){
  var resumeSkills = detectSkills(resumeText);
  var hasJd = !!(jdText && jdText.trim() && detectSkills(jdText).length);
  var jdSkills = hasJd ? detectSkills(jdText) : [];
  var resumeSet = {}; resumeSkills.forEach(function(s){ resumeSet[s.name]=s; });
  var matched = jdSkills.filter(function(s){ return resumeSet[s.name]; });
  var missing = jdSkills.filter(function(s){ return !resumeSet[s.name]; });
  var jdSet = {}; jdSkills.forEach(function(s){ jdSet[s.name]=s; });
  var extra = resumeSkills.filter(function(s){ return !jdSet[s.name]; });
  var score = hasJd ? Math.round(matched.length / jdSkills.length * 100) : null;
  var semantic = hasJd ? semanticSimilarity(resumeText, jdText) : null;
  var cats;
  if(hasJd){
    cats = CATEGORIES.map(function(cat){
      var inCat = jdSkills.filter(function(s){ return s.cat===cat; });
      if(!inCat.length) return null;
      var m = inCat.filter(function(s){ return resumeSet[s.name]; });
      return { cat:cat, total:inCat.length, matched:m.length, pct:Math.round(m.length/inCat.length*100) };
    }).filter(Boolean);
  } else {
    /* Resume-only: breakdown of the skills found in the resume, per category,
       against every taxonomy skill in that category. */
    cats = CATEGORIES.map(function(cat){
      var inResume = resumeSkills.filter(function(s){ return s.cat===cat; });
      if(!inResume.length) return null;
      var totalInCat = SKILLS.filter(function(s){ return s.cat===cat; }).length;
      return { cat:cat, total:totalInCat, matched:inResume.length, pct:Math.round(inResume.length/totalInCat*100) };
    }).filter(Boolean);
  }
  var health = [
    { label:"Email address present", ok:/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(resumeText) },
    { label:"Phone number present", ok:/(\+?\d[\d\s()-]{7,}\d)/.test(resumeText) },
    { label:"Education section mentioned", ok:/\beducation\b|\bdegree\b|\buniversity\b|\bb\.?e\b|\bb\.?tech\b|\bbachelor/i.test(resumeText) },
    { label:"Experience section mentioned", ok:/\bexperience\b|\bintern(ship)?\b|\bworked\b|\bemployed\b/i.test(resumeText) },
    { label:"Skills section mentioned", ok:/\bskills?\b|\btechnologies\b|\btools\b/i.test(resumeText) },
    { label:"Projects mentioned", ok:/\bprojects?\b|\bbuilt\b|\bdeveloped\b/i.test(resumeText) },
    { label:"LinkedIn or GitHub link", ok:/linkedin\.com|github\.com/i.test(resumeText) },
    { label:"Length: 200–1,200 words (" + wordCount(resumeText) + " words)", ok:(function(){ var w=wordCount(resumeText); return w>=200 && w<=1200; })() }
  ];
  var catSet = {}; resumeSkills.forEach(function(s){ catSet[s.cat]=1; });
  var ats = computeATS(resumeText, { skillCount: resumeSkills.length, catCount: Object.keys(catSet).length, jdCov: hasJd ? score : null });
  var experience = detectExperience(resumeText);
  return {
    id: Date.now(), date: new Date().toISOString(), fileName: fileName || "Pasted resume text",
    hasJd: hasJd,
    score: score, semantic: semantic,
    matched: matched, missing: missing, extra: extra,
    jobs: computeJobMatches(resumeSkills),
    jdSkills: jdSkills, resumeSkills: resumeSkills,
    cats: cats, health: health, words: wordCount(resumeText),
    ats: ats, experience: experience, resumeText: resumeText
  };
}
