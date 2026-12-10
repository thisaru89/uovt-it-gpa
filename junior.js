// 2025 student handbooks, section 5.3.3. Fields: code | credits | type | title.
const parseModules = rows => rows.trim().split('\n').map(row => {
    const [c, cr, type, n] = row.split('|');
    return {c, n, cr:Number(cr), t:type.endsWith('NG')?'NG':'GPA', category:type.startsWith('E')?'E':'C'};
});
const juniorY1 = {
sem1: parseModules(`
IT103012|3|CG|Mathematics for IT I
IT104022|4|CG|Computer Programming
IT102030|2|CG|Information Systems
IT103042|3|CG|Digital Electronics
IT104052|4|CG|Data Communication and Networks
IT103062|3|CG|Database Design
IT104072|4|CG|Internet Technologies
IT103082|3|CG|English Language Communication Skills for IT I
`),
sem2: parseModules(`
IT203012|3|CG|Mathematics for IT II
IT203022|3|CG|Computer Architecture
IT204032|4|CG|Data Structures and Algorithms
IT204040|4|CG|Software Engineering Practices
IT204050|4|CG|Object Oriented Programming
IT204062|4|CG|Web Programming
IT203072|3|CG|Computer Networks
IT203082|3|CNG|English Language Communication Skills for IT II
IT206090|6|CNG|Industrial Exposure
`)
};
const juniorS5 = parseModules(`
IT514012|14|CG|Work Based / Industrial Training / Business Incubation
IT504020|4|CG|Final Year Project Phase I
`);
const juniorElectives3 = parseModules(`
IT302090|2|ENG|Psychology for IT
IT302102|2|ENG|Soft Skills and Personal Development
`);
const juniorElectives4 = parseModules(`
IT402091|2|ENG|Meditation & Stress Management
IT402100|2|ENG|Energy Management in IT Environment
`);
const juniorCurric = {
software: {
 sem1: juniorY1.sem1.map(s=>s.c==='IT103082'?{...s,c:'IT103080'}:s),
 sem2: juniorY1.sem2.map(s=>s.c==='IT203082'?{...s,c:'IT203090'}:s.c==='IT206090'?{...s,c:'IT206080'}:s),
 sem3: [...parseModules(`
IT304012|4|CG|Database Systems and Programming
IT302022|2|CG|Operating Systems
IT304032|4|CG|Web Technology and Applications
IT304040|4|CG|Python Programming
IT303052|3|CG|Software Architectures and Design
IT303062|3|CG|Software Deployment and Evolution
IT304072|4|CG|Software Testing and Reliability
IT304082|4|CG|Database Implementation
`),...juniorElectives3],
 sem4:[...parseModules(`
IT404011|4|CG|Mobile Application Development
IT402022|2|CG|Entrepreneurship Development and Management
IT403030|3|CG|Cloud Computing
IT404040|4|CG|UI & UX Engineering
IT404050|4|CG|Full stack Development
IT403062|3|CG|Research Methodology
IT404070|4|CG|Fundamentals of AI
IT404080|4|CG|Business Intelligence
`),...juniorElectives4],
 sem5:juniorS5,
 sem6:parseModules(`
IT604012|4|CG|Professional Practices in IT
IT603022|3|CG|Digital Marketing
IT604032|4|CG|Enterprise Systems
IT604042|4|CG|Information Systems Security and Practices
IT604052|4|CG|Enterprise Application Development
IT604062|4|CG|Software Project Management
IT604071|4|CG|Intelligent Systems
IT603080|3|CG|Software Engineering for Dependable Systems
IT604090|4|CG|Artificial Cognitive Systems
IT608100|8|CG|Final Year Project Phase II
`)
},
network:{
 ...juniorY1,
 sem3:[...parseModules(`
IT304012|4|CG|Database Systems and Programming
IT302022|2|CG|Operating Systems
IT304152|4|CG|Server Administration
IT304162|4|CG|Internetwork Switching
IT304172|4|CG|System Administration
IT304180|4|CG|Network Security
IT304192|4|CG|Wireless Communication
IT304200|4|CG|Cyber Security
`),...juniorElectives3],
 sem4:[...parseModules(`
IT404011|4|CG|Mobile Application Development
IT402022|2|CG|Entrepreneurship Development and Management
IT403030|3|CG|Cloud Computing
IT403062|3|CG|Research Methodology
IT403120|3|CG|Cryptography and Applications
IT404130|4|CG|Network Programming and Automation
IT403142|3|CG|Internetwork Routing
IT404070|4|CG|Fundamentals of AI
`),...juniorElectives4],
 sem5:juniorS5,
 sem6:parseModules(`
IT604012|4|CG|Professional Practices in IT
IT604190|4|CG|Vulnerability Assessment and Penetration Testing
IT604202|4|CG|Network Project Management
IT605210|5|CG|Virtualization and Cloud Security
IT604222|4|CG|Network Systems Implementation
IT604230|4|CG|Broadband and Wide Area Networks
IT604242|4|CG|Photonics and Fiber Optics
IT605250|5|CG|IoT Technologies
IT608100|8|CG|Final Year Project Phase II
`)
},
multimedia:{
 ...juniorY1,
 sem3:[...parseModules(`
IT304012|4|CG|Database Systems and Programming
IT302022|2|CG|Operating Systems
IT304032|4|CG|Web Technology and Applications
IT303112|3|CG|Art and Design
IT305122|5|CG|2D and 3D Graphics
IT306132|6|CG|Video Production Techniques
IT303142|3|CG|Animation Technology and Applications
`),...juniorElectives3],
 sem4:[...parseModules(`
IT404011|4|CG|Mobile Application Development
IT402022|2|CG|Entrepreneurship Development and Management
IT403030|3|CG|Cloud Computing
IT404040|4|CG|UI & UX Engineering
IT404050|4|CG|Full stack Development
IT403062|3|CG|Research Methodology
IT404070|4|CG|Fundamentals of AI
IT405112|5|CG|Digital Signal Processing Techniques and Image Processing
`),...juniorElectives4],
 sem5:juniorS5,
 sem6:parseModules(`
IT604012|4|CG|Professional Practices in IT
IT603022|3|CG|Digital Marketing
IT604110|4|CG|Mixed Reality Product Development
IT602122|2|CG|Audio Engineering and Music Production
IT602132|2|CNG|Photography
IT604142|4|CG|Audio and Video Postproduction Techniques
IT604150|4|CG|Creative Media Product Development
IT604162|4|CG|Multimedia Project Management
IT603171|3|CG|Content Management Systems and Frameworks
IT604182|4|CG|Multimedia Data Processing
IT608100|8|CG|Final Year Project Phase II
`)
}};
