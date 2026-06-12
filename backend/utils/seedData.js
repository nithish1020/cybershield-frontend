const mongoose = require('mongoose');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Quiz = require('../models/Quiz');
const User = require('../models/User');

const seedData = async () => {
  try {
    // Clear existing courseware data
    await Course.deleteMany();
    await Lesson.deleteMany();
    await Quiz.deleteMany();

    console.log('Database cleared of existing course, lesson, and quiz data.');

    // ----------------------------------------------------
    // COURSE 1: Introduction To Cybersecurity (Beginner)
    // ----------------------------------------------------
    const courseIntro = await Course.create({
      title: 'Introduction To Cybersecurity',
      description: 'Learn the core principles of cybersecurity, understand basic threat landscapes, and avoid common traps.',
      level: 'Beginner',
      category: 'Introduction'
    });

    const lessonsIntro = [
      {
        title: 'What is Cybersecurity?',
        description: 'An overview of what cybersecurity is and the CIA triad.',
        content: `Cybersecurity is the practice of protecting systems, networks, devices, and data from digital attacks. These cyberattacks are usually aimed at accessing, changing, or destroying sensitive information; extorting money from users; or interrupting normal business processes.\n\nAt the core of cybersecurity is the **CIA Triad**:\n\n*   **Confidentiality**: Ensuring only authorized individuals can access specific information.\n*   **Integrity**: Guaranteeing that data remains accurate, complete, and unaltered by unauthorized parties.\n*   **Availability**: Making sure systems, networks, and data are accessible to authorized users when needed.`,
        examples: ['A bank encrypts account data to preserve confidentiality.', 'A hashing algorithm checks if a downloaded file was altered, preserving integrity.'],
        tips: ['Always consider whether your actions support confidentiality, integrity, and availability.'],
        order: 1
      },
      {
        title: 'Importance of Cybersecurity',
        description: 'Why digital safety matters in today\'s interconnected world.',
        content: `In today’s highly connected world, everyone benefits from advanced cyber-defense programs. At an individual level, a cybersecurity breach can result in everything from identity theft to extortion, to the loss of important data like family photos.\n\nFor businesses and governments, the stakes are even higher. A breach can disrupt operations, compromise critical infrastructure, result in massive financial fines, and destroy customer trust that took decades to build.`,
        examples: ['A ransomware attack shuts down a hospital group\'s scheduling system.', 'A data breach exposes million of customer records, leading to a class-action lawsuit.'],
        tips: ['Cybersecurity is not just an IT department concern; it is a personal and organizational responsibility.'],
        order: 2
      },
      {
        title: 'Cyber Threat Types',
        description: 'Understand the main categories of cyber dangers.',
        content: `Cyber threats take many forms. The most common include:\n\n*   **Phishing**: Fraudulent emails or messages designed to steal sensitive data.\n*   **Malware**: Malicious software (viruses, trojans, ransomware) installed on a device without consent.\n*   **Social Engineering**: Manipulating people into giving up confidential information.\n*   **Man-in-the-Middle (MitM)**: Attackers intercepting communications on insecure networks.`,
        examples: ['An employee receives an email that looks like their HR portal, asking to verify payroll routing numbers.', 'A fake security update contains a backdoor Trojan.'],
        tips: ['Identify the type of threat to formulate the correct defensive response.'],
        order: 3
      },
      {
        title: 'Digital Safety',
        description: 'Core hygiene protocols for your daily digital life.',
        content: `Digital safety starts with good cyber hygiene. Just like washing hands prevents physical illness, basic cyber habits block the vast majority of automated script attacks. Basic hygiene includes keeping software updated, avoiding questionable links, backing up data regularly, and separating work activities from personal ones.`,
        examples: ['Enabling automatic updates on operating systems and web browsers.', 'Setting up scheduled external hard-drive backups.'],
        tips: ['Apply updates immediately; they frequently patch active, zero-day security vulnerabilities.'],
        order: 4
      },
      {
        title: 'Common Cyber Mistakes',
        description: 'Learn the primary errors users commit that compromise security.',
        content: `Most cyber breaches involve human error. Typical mistakes include:\n\n1.  Recycling the same password across multiple websites.\n2.  Clicking links or opening attachments without inspecting the sender.\n3.  Working on sensitive accounts over public Wi-Fi without a VPN.\n4.  Ignoring security warnings and software update popups.\n5.  Plugging unknown USB drives into work machines.`,
        examples: ['A worker uses the password "Welcome123" for both their personal blog and corporate workstation.', 'Plugging in a random USB drive found in the parking lot.'],
        tips: ['Slow down and verify! Cyber criminals count on distraction and impatience.'],
        order: 5
      }
    ];

    for (const l of lessonsIntro) {
      await Lesson.create({ ...l, courseId: courseIntro._id });
    }

    await Quiz.create({
      courseId: courseIntro._id,
      title: 'Introduction to Cybersecurity Quiz',
      timeLimit: 180,
      questions: [
        {
          questionText: 'What are the three pillars of the CIA Triad in cybersecurity?',
          options: [
            'Centralization, Identity, Access',
            'Confidentiality, Integrity, Availability',
            'Cryptography, Inspection, Authentication',
            'Control, Installation, Analysis'
          ],
          correctAnswerIndex: 1
        },
        {
          questionText: 'Which cyber threat involves manipulating humans into giving up secrets rather than cracking technical codes?',
          options: [
            'Ransomware injection',
            'Brute force attacks',
            'Social Engineering',
            'SQL Injection'
          ],
          correctAnswerIndex: 2
        },
        {
          questionText: 'Why is it critical to apply software updates immediately?',
          options: [
            'They always make the interface look better',
            'They frequently patch active security vulnerabilities',
            'They delete cookies from your browser',
            'They free up database memory'
          ],
          correctAnswerIndex: 1
        }
      ]
    });

    // ----------------------------------------------------
    // COURSE 2: Password Security (Beginner)
    // ----------------------------------------------------
    const coursePassword = await Course.create({
      title: 'Password Security',
      description: 'Master credential protection, explore multi-factor authentication, and learn how hackers crack passwords.',
      level: 'Beginner',
      category: 'Credentials'
    });

    const lessonsPassword = [
      {
        title: 'Creating Strong Passwords',
        description: 'How to formulate high-entropy, guess-resistant passphrases.',
        content: `A strong password is your first line of defense. Hackers use automated tools that can test billions of combinations in seconds. Therefore, short passwords, even with symbols, are weak.\n\n**Best Practices for Strength**:\n*   **Length is King**: Minimum 12-16 characters.\n*   **Passphrases**: Combine 4-5 random words (e.g., \`correct-horse-battery-staple\`). This is easy for you to remember but extremely difficult for computer dictionaries to guess.\n*   **Mix Characters**: Use a mix of uppercase letters, lowercase letters, numbers, and symbols.`,
        examples: ['Using "dinosaur-coffee-planet-guitar" instead of "P@$$w0rd!".'],
        tips: ['Avoid using personal information like birthdays, pets, or names in your passwords.'],
        order: 1
      },
      {
        title: 'Password Attacks',
        description: 'How malicious actors steal and crack credentials.',
        content: `Hackers rarely guess passwords manually. They use several automated attack vectors:\n\n*   **Credential Stuffing**: Trying automated lists of breached usernames and passwords on various popular sites.\n*   **Dictionary Attacks**: Testing millions of common words, phrases, and typical modifications (like replacing 'e' with '3').\n*   **Keylogging**: Malware that records your keystrokes to steal your login credentials as you type them.`,
        examples: ['A hacker breaches a small forum, steals passwords, and automatically tests them on bank portals.'],
        tips: ['Never reuse credentials. If a minor forum is breached, your main banking or work email is exposed if you recycle passwords.'],
        order: 2
      },
      {
        title: 'Brute Force Attacks',
        description: 'Understanding computational guessing engines.',
        content: `A brute-force attack involves an attacker using a computer program to systematically try every possible combination of letters, numbers, and symbols until they find the correct password.\n\nAs computer processing power grows, the time required to crack short passwords decreases exponentially. A 6-character password can be brute-forced instantly, whereas a 14-character passphrase could take centuries to crack.`,
        examples: ['A hacker runs a script attempting every combinations from aaaaaa to zzzzzz against an unsecured endpoint.'],
        tips: ['Use long passwords to make brute-force attacks computationally impossible.'],
        order: 3
      },
      {
        title: 'Password Managers',
        description: 'Why you should outsource your memory to secure vaults.',
        content: `Since you must have a unique, long, random password for every website, it is impossible to memorize them all. Password Managers solve this.\n\nThey are secure vaults that store your passwords in an encrypted format. You only need to remember one strong Master Password. The manager will auto-generate strong passwords and autofill them on legitimate websites.`,
        examples: ['Using applications like Bitwarden, 1Password, or Keepass to manage logins.'],
        tips: ['Protect your password manager master account with a long passphrase and multi-factor authentication.'],
        order: 4
      },
      {
        title: 'Multi Factor Authentication',
        description: 'Securing access with multiple independent verification layers.',
        content: `Multi-Factor Authentication (MFA) requires a user to present two or more credentials to gain access. MFA relies on three factors:\n\n1.  **Something you know**: Password or PIN.\n2.  **Something you have**: Smart card, physical token, or authenticator app on a phone.\n3.  **Something you are**: Biometrics (fingerprint, facial recognition).\n\nIf a hacker steals your password, they still cannot access your account without the second factor (e.g., your phone's authenticator code).`,
        examples: ['Logging into email, then entering a code sent to an authenticator app.', 'Using face ID alongside a passcode on a mobile device.'],
        tips: ['Enable MFA on every critical account, especially email, financial portals, and password managers.'],
        order: 5
      }
    ];

    for (const l of lessonsPassword) {
      await Lesson.create({ ...l, courseId: coursePassword._id });
    }

    await Quiz.create({
      courseId: coursePassword._id,
      title: 'Password Security Quiz',
      timeLimit: 180,
      questions: [
        {
          questionText: 'Which of the following makes a password most secure against automated cracking systems?',
          options: [
            'Adding a capital letter at the beginning and an exclamation mark at the end',
            'Using a short word but replacing "e" with "3"',
            'Using a long passphrase of 4-5 random words',
            'Using your date of birth mixed with your name'
          ],
          correctAnswerIndex: 2
        },
        {
          questionText: 'What is credential stuffing?',
          options: [
            'A hacker guessing passwords based on your social media profiles',
            'Automatically testing lists of previously leaked credentials on other websites',
            'Using a physical device to capture keystrokes',
            'Flooding a website with requests to crash it'
          ],
          correctAnswerIndex: 1
        },
        {
          questionText: 'If a hacker steals your password, what security control will prevent them from accessing your account?',
          options: [
            'A stronger firewall',
            'Anti-virus software',
            'Multi-Factor Authentication (MFA)',
            'Updating your browser'
          ],
          correctAnswerIndex: 2
        }
      ]
    });

    // ----------------------------------------------------
    // COURSE 3: Internet Safety (Beginner)
    // ----------------------------------------------------
    const courseInternet = await Course.create({
      title: 'Internet Safety',
      description: 'Browse the web securely, detect public Wi-Fi risks, understand encryption, and protect your privacy.',
      level: 'Beginner',
      category: 'Web Safety'
    });

    const lessonsInternet = [
      {
        title: 'Safe Browsing',
        description: 'Avoiding malicious downloads and bad neighborhoods on the web.',
        content: `Safe browsing means staying alert to browser cues and avoiding suspicious sites. Malicious websites are designed to silently download malware (drive-by downloads) or trick you into entering credentials.\n\nAlways double-check domain spellings in the address bar and read browser security warnings carefully.`,
        examples: ['A popup claims "Your computer is infected! Click here to clean it." Clicking it actually installs malware.'],
        tips: ['Never download software or browser extensions from untrusted, third-party sites.'],
        order: 1
      },
      {
        title: 'HTTPS',
        description: 'Understand web traffic encryption.',
        content: `HTTPS (Hypertext Transfer Protocol Secure) encrypts the communication between your web browser and the website. This prevents anyone on your local network or internet provider from intercepting your data (such as passwords or credit cards) in transit.\n\nLook for the **padlock icon** in the browser address bar. Non-secured HTTP websites transmit data in plain text, meaning anyone on your network can read it.`,
        examples: ['Submitting credit card information on an HTTPS-enabled retail site.', 'Seeing a "Not Secure" warning when entering a password on a legacy site.'],
        tips: ['HTTPS protects data in transit, but it does NOT guarantee the website itself is safe or honest.'],
        order: 2
      },
      {
        title: 'Public WiFi Risks',
        description: 'The hazards of open network hotspots.',
        content: `Public Wi-Fi networks are insecure by design. Since they don't require passwords or use open encryption, anyone connected to the same Wi-Fi can intercept your traffic. Attackers also set up fake Wi-Fi hotspots (e.g., "Starbucks_Free_WiFi") to route your connection through their hacker rig.`,
        examples: ['A hacker intercepts bank login cookies of customers on an open airport Wi-Fi hotspot.'],
        tips: ['If you must use public Wi-Fi, always connect to a Virtual Private Network (VPN) first.'],
        order: 3
      },
      {
        title: 'Browser Security',
        description: 'Configuring your web browser for defense.',
        content: `Your browser is your window to the web, and it can be exploited. Safeguard it by keeping it updated, removing unused extensions (which can be hijacked), block third-party trackers, and clearing cookies and cache regularly.`,
        examples: ['A rogue Chrome extension starts tracking your search queries and serving malicious ads.'],
        tips: ['Check your browser extension settings and disable anything you do not recognize or no longer use.'],
        order: 4
      },
      {
        title: 'Online Privacy',
        description: 'Minimizing your digital footprint.',
        content: `Protecting your online privacy means limiting what information you share publicly. Advertisers and hackers track your habits, locations, and personal details to build profiles on you.\n\nUse privacy-focused search engines, adjust social media settings to private, and be cautious about filling out public surveys or forms.`,
        examples: ['A scammer uses details shared on public Facebook pages to answer your security questions.'],
        tips: ['Search your name online occasionally to audit what personal information is publicly accessible.'],
        order: 5
      }
    ];

    for (const l of lessonsInternet) {
      await Lesson.create({ ...l, courseId: courseInternet._id });
    }

    await Quiz.create({
      courseId: courseInternet._id,
      title: 'Internet Safety Quiz',
      timeLimit: 180,
      questions: [
        {
          questionText: 'What does HTTPS do to secure your web browsing?',
          options: [
            'It scans your computer for viruses',
            'It encrypts the connection between your browser and the website',
            'It automatically deletes your browsing history',
            'It blocks all pop-up advertisements'
          ],
          correctAnswerIndex: 1
        },
        {
          questionText: 'Why is it dangerous to connect to an open public Wi-Fi network?',
          options: [
            'It uses too much battery power',
            'Other users on the network can potentially intercept your unencrypted data',
            'It automatically updates all your software',
            'It limits your internet browsing speed'
          ],
          correctAnswerIndex: 1
        },
        {
          questionText: 'What does the padlock icon in your browser address bar represent?',
          options: [
            'The website is 100% safe and verified to have no malware',
            'The connection is encrypted using HTTPS',
            'Your browser password vault is locked',
            'The website is blocked by your firewall'
          ],
          correctAnswerIndex: 1
        }
      ]
    });

    // ----------------------------------------------------
    // COURSE 4: Phishing Awareness (Intermediate)
    // ----------------------------------------------------
    const coursePhishing = await Course.create({
      title: 'Phishing Awareness',
      description: 'Recognize email phishing, spear phishing, smishing, vishing, fake websites, and advanced detection rules.',
      level: 'Intermediate',
      category: 'Phishing'
    });

    const lessonsPhishing = [
      {
        title: 'What is Phishing',
        description: 'An introduction to deceptive messaging scams.',
        content: `Phishing is a form of social engineering where attackers send fraudulent messages designed to trick you into revealing sensitive information, clicking a malicious link, or downloading malware.\n\nPhishing messages often impersonate reputable entities like banks, IT departments, government agencies, or executives.`,
        examples: ['Receiving a notification that your cloud storage is full with a link to buy more space.'],
        tips: ['If a message prompts sudden fear, curiosity, or urgency, it is highly likely to be phishing.'],
        order: 1
      },
      {
        title: 'Email Phishing',
        description: 'The most common phishing method.',
        content: `Email phishing is a mass-scale attack where millions of identical messages are sent. Attackers spoof email headers to display familiar brand names, request account verification, offer prizes, or demand immediate action due to "suspicious account activity".`,
        examples: ['An email from "Netflix" claiming your payment failed, asking you to update your billing details immediately.'],
        tips: ['Always check the domain of the sender address after the @ symbol.'],
        order: 2
      },
      {
        title: 'Spear Phishing',
        description: 'Highly targeted attacks customized for individuals.',
        content: `Unlike mass phishing, **Spear Phishing** is a highly targeted attack directed at a specific individual or organization. Attackers gather personal details from social media, public records, or corporate websites to make the message look extremely convincing.`,
        examples: ['An accountant receives an email purporting to be from the CEO, referencing a real ongoing vendor project and requesting an urgent wire transfer.'],
        tips: ['Always verify unusual requests for transfers or data through a secondary communication channel.'],
        order: 3
      },
      {
        title: 'Smishing',
        description: 'Phishing attacks delivered via SMS text messages.',
        content: `Smishing (SMS Phishing) uses text messages instead of emails. Since people trust text messages more than emails, smishing has a high success rate. They often involve package delivery notifications, bank alerts, or tax refunds.`,
        examples: ['A text message: "USPS Alert: Your package has been held due to address error. Update here: usps-postage-hold.info"'],
        tips: ['Never click links in text messages from unknown mobile numbers.'],
        order: 4
      },
      {
        title: 'Vishing',
        description: 'Voice phishing scams.',
        content: `Vishing (Voice Phishing) involves phone calls from scammers pretending to be support agents, tax collectors, or bank representatives. They use spoofed caller IDs and high-pressure tactics to extract passwords, OTPs, or financial information.`,
        examples: ['A caller claiming to be from the IRS, demanding immediate payment via gift cards under threat of arrest.'],
        tips: ['Hang up and call the company back using their official customer service number.'],
        order: 5
      },
      {
        title: 'Fake Websites',
        description: 'Detecting spoofed login portals.',
        content: `Phishers create replicas of login pages (like Google, Microsoft, or bank portals). When you input your password, it goes straight to the attacker. Inspect the domain. A site might look identical to Microsoft, but the URL is actually \`login.microsoft.security-update.com\`.`,
        examples: ['Entering credentials on "g00gle.com" instead of "google.com".'],
        tips: ['Use a password manager; they will refuse to autofill credentials if the domain is even slightly different.'],
        order: 6
      },
      {
        title: 'Phishing Detection',
        description: 'Practical tactics to verify messages.',
        content: `To detect phishing, look for these common warning signs:\n\n1.  **Generic Greetings**: "Dear Customer" instead of your name.\n2.  **Mismatched domains**: Email display name says "Chase Bank" but the address is \`chase@gmail.com\`.\n3.  **Urgency or threats**: "Your account will be suspended in 24 hours".\n4.  **Suspicious hyperlinks**: Hover to reveal the actual destination.`,
        examples: ['An urgent email from "IT Admin" asking to click a link to upgrade your mailbox quota.'],
        tips: ['When in doubt, use the platform\'s **Report Threat** feature to let the security team inspect it.'],
        order: 7
      }
    ];

    for (const l of lessonsPhishing) {
      await Lesson.create({ ...l, courseId: coursePhishing._id });
    }

    await Quiz.create({
      courseId: coursePhishing._id,
      title: 'Phishing Awareness Quiz',
      timeLimit: 240,
      questions: [
        {
          questionText: 'What is the primary difference between mass phishing and spear phishing?',
          options: [
            'Spear phishing uses text messages only',
            'Spear phishing is highly targeted and customized for a specific individual',
            'Mass phishing is always encrypted',
            'Spear phishing does not contain links'
          ],
          correctAnswerIndex: 1
        },
        {
          questionText: 'You receive a text message saying you have a package hold, prompting you to click a link. What type of attack is this?',
          options: [
            'Vishing',
            'Keylogging',
            'Smishing',
            'Ransomware'
          ],
          correctAnswerIndex: 2
        },
        {
          questionText: 'How can you safely verify where a hyperlink in a suspicious email goes without clicking it?',
          options: [
            'Open the browser developer tools',
            'Right-click and copy the link text',
            'Hover your mouse cursor over the link to preview the actual destination URL',
            'Search the sender name on Google'
          ],
          correctAnswerIndex: 2
        }
      ]
    });

    // ----------------------------------------------------
    // SEED ADDITIONAL COURSES SUMMARY (TO PREVENT INCOMPLETE DATA)
    // ----------------------------------------------------
    const courseSocial = await Course.create({
      title: 'Social Engineering',
      description: 'Learn the basics of social engineering, manipulation techniques, and identity theft prevention.',
      level: 'Intermediate',
      category: 'Social Engineering'
    });
    
    await Lesson.create({
      courseId: courseSocial._id,
      title: 'Social Engineering Basics',
      description: 'Understanding the human hacker methodology.',
      content: `Social engineering is the art of manipulating people so they give up confidential information. The types of information these criminals are seeking can vary, but when individuals are targeted the criminals are usually trying to trick you into giving them your passwords or bank information, or access your computer to secretly install malicious software.\n\nCriminals use social engineering because it is usually easier to exploit your natural inclination to trust than it is to discover ways to hack your software. For example, it is much easier to trick someone into giving you their password than it is to try and hack their password.`,
      examples: ['A caller pretends to be a delivery driver needing access past the security lobby desk.'],
      tips: ['Never let strangers tail behind you into secure building zones without scanning their badge.'],
      order: 1
    });

    await Quiz.create({
      courseId: courseSocial._id,
      title: 'Social Engineering Quiz',
      timeLimit: 120,
      questions: [
        {
          questionText: 'Why do hackers use social engineering techniques?',
          options: [
            'Because human trust is often easier to exploit than hacking technical software controls',
            'Because it is a faster automated server scripting tool',
            'Because it bypasses the internet router',
            'Because they want to test your typing speed'
          ],
          correctAnswerIndex: 0
        }
      ]
    });

    const courseMalware = await Course.create({
      title: 'Malware Protection',
      description: 'Understand malware categories including viruses, Trojans, ransomware, and spyware.',
      level: 'Intermediate',
      category: 'Malware'
    });

    await Lesson.create({
      courseId: courseMalware._id,
      title: 'Malware Types',
      description: 'A breakdown of various malicious software classes.',
      content: `Malware is a catch-all term for any type of malicious software designed to harm or exploit any programmable device, service, or network. The most common classes include:\n\n*   **Viruses**: Attach to clean files and spread throughout a system, damaging files.\n*   **Trojans**: Disguise themselves as legitimate software but execute malicious payloads in the background.\n*   **Ransomware**: Encrypts your files and demands a payment (ransom) to restore access.\n*   **Spyware**: Secretly records your activity (like logging keystrokes or browser habits) and reports it to attackers.`,
      examples: ['An accounting app download contains a hidden Trojan that logs credentials.', 'Ransomware locks corporate servers, renaming files to .locked extension.'],
      tips: ['Always keep active real-time protection enabled in your operating system.'],
      order: 1
    });

    await Quiz.create({
      courseId: courseMalware._id,
      title: 'Malware Protection Quiz',
      timeLimit: 120,
      questions: [
        {
          questionText: 'Which type of malware encrypts files and demands payment in exchange for the decryption key?',
          options: [
            'Adware',
            'Spyware',
            'Ransomware',
            'Rootkit'
          ],
          correctAnswerIndex: 2
        }
      ]
    });

    const courseNetwork = await Course.create({
      title: 'Network Security',
      description: 'Learn firewall mechanics, VPN configurations, and protective routing practices.',
      level: 'Advanced',
      category: 'Network'
    });

    await Lesson.create({
      courseId: courseNetwork._id,
      title: 'Network Basics',
      description: 'Understanding ports, protocols, and network interfaces.',
      content: `A secure network requires monitoring traffic as it moves between trust boundaries.\n\n*   **Firewalls**: Hardware or software gates that enforce traffic policies. They inspect packets for allowed port/IP configurations and block illegitimate inbound requests.\n*   **VPNs**: Secure tunnels that encrypt network payload. This ensures local listeners (sniffers) see only cipher text, protecting corporate connection details.`,
      examples: ['A firewall blocking incoming connections on port 22 (SSH) except from the corporate IP range.'],
      tips: ['Configure a host-based firewall on all employee workstations.'],
      order: 1
    });

    await Quiz.create({
      courseId: courseNetwork._id,
      title: 'Network Security Quiz',
      timeLimit: 120,
      questions: [
        {
          questionText: 'What is the main purpose of a network firewall?',
          options: [
            'To encrypt files on the local drive',
            'To monitor and filter incoming and outgoing network traffic based on security rules',
            'To store password records',
            'To check your internet browsing speed'
          ],
          correctAnswerIndex: 1
        }
      ]
    });

    // ----------------------------------------------------
    // SEED DEFAULT ADMINISTRATIVE USER
    // ----------------------------------------------------
    const adminExists = await User.findOne({ email: 'admin@cybershield.ai' });
    if (!adminExists) {
      await User.create({
        name: 'CyberShield Administrator',
        email: 'admin@cybershield.ai',
        password: 'AdminPassword123!',
        role: 'ADMIN',
        securityScore: 100,
        badges: ['Platform Founder']
      });
      console.log('Default Admin user created: admin@cybershield.ai / AdminPassword123!');
    }

    const trainerExists = await User.findOne({ email: 'trainer@cybershield.ai' });
    if (!trainerExists) {
      await User.create({
        name: 'Senior Threat Instructor',
        email: 'trainer@cybershield.ai',
        password: 'TrainerPassword123!',
        role: 'TRAINER',
        securityScore: 100,
        badges: ['Lead Instructor']
      });
      console.log('Default Trainer user created: trainer@cybershield.ai / TrainerPassword123!');
    }

    const studentExists = await User.findOne({ email: 'student@cybershield.ai' });
    if (!studentExists) {
      await User.create({
        name: 'Alice Cooper',
        email: 'student@cybershield.ai',
        password: 'StudentPassword123!',
        role: 'STUDENT',
        securityScore: 85,
        badges: ['Cyber Beginner']
      });
      console.log('Default Student user created: student@cybershield.ai / StudentPassword123!');
    }

    console.log('Data seeding completed successfully.');
  } catch (err) {
    console.error('Data seeding failed:', err.message);
    throw err;
  }
};

// If run directly from terminal
if (require.main === module) {
  const dotenv = require('dotenv');
  dotenv.config({ path: '../.env' });

  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cybershield';
  console.log(`Connecting to database for seeding at: ${mongoURI}`);

  mongoose.connect(mongoURI)
    .then(async () => {
      console.log('Connected to MongoDB. Starting seed...');
      await seedData();
      await mongoose.disconnect();
      console.log('Disconnected from MongoDB.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Error connecting to database:', err.message);
      process.exit(1);
    });
}

module.exports = seedData;
