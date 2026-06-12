// @desc    Interact with CyberGuard AI chatbot
// @route   POST /api/chat
// @access  Private
exports.chat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, error: 'Please enter a message' });
    }

    const input = message.toLowerCase().trim();
    let responseText = '';

    // Advanced heuristics and keywords representing cybersecurity queries
    if (input.includes('otp') || input.includes('verification code') || input.includes('one-time password')) {
      responseText = `### ⚠️ High Phishing Risk: One-Time Passwords (OTP)
      
One-time passwords (OTPs) are the final line of defense for your accounts. Sharing an OTP compromises your account security immediately.

**Key Advice:**
1. **Never Share OTPs**: No legitimate organization, bank, or administrator will ever ask you to verify or read back an OTP.
2. **Beware of Urgent Requests**: Scammers often call or text claiming your account was compromised and ask for the OTP to "verify your identity" or "block the transaction". This is a trick.
3. **Enable App-Based Authenticator**: If possible, switch from SMS OTPs to authenticator apps (like Google Authenticator or Microsoft Authenticator) which are highly resistant to interception and SIM-swapping attacks.`;
    } 
    else if (input.includes('phish') || input.includes('fake email') || input.includes('suspicious link') || input.includes('received an email')) {
      responseText = `### 🎣 Phishing Defense Protocol
      
Phishing is the most common vector for organizational compromise. When you receive a suspicious message:

**Immediate Action Checklist:**
1. **Inspect the Sender Address**: Check the full sender header, not just the display name. Look for minor spelling errors (e.g., \`support@paypa1.com\` instead of \`support@paypal.com\`).
2. **Verify URL Destinations**: Hover over the hyperlink without clicking it. Look at the status bar at the bottom of your browser to check the actual URL. Watch for unexpected subdomains (e.g., \`accounts.google.com.attackerdomain.ru\`).
3. **Don't open attachments**: Avoid opening \`.zip\`, \`.exe\`, or macro-enabled Office documents from unknown sources.
4. **Use the Phishing Simulator or Report Tool**: Submit it directly to our security operations center using the **Report Threat** button in your sidebar to earn Security Score points.`;
    }
    else if (input.includes('malware') || input.includes('virus') || input.includes('ransomware') || input.includes('spyware')) {
      responseText = `### 🛡️ Malware Response & Containment
      
If you suspect your workstation has been infected by malware or ransomware:

**Containment Steps:**
1. **Isolate the Device**: Immediately disconnect the computer from the network (unplug the Ethernet cable and disable Wi-Fi) to prevent the malware from propagating laterally across the corporate network.
2. **Notify Security Operations**: Contact your IT Helpdesk or Security team immediately from a separate device.
3. **Do Not Pay Ransom**: If infected with ransomware, paying the ransom does not guarantee data decryption and finances criminal organizations.
4. **Run Antivirus Scan**: Keep active endpoint protection (like Windows Defender or enterprise EDR tools) turned on and fully updated.`;
    }
    else if (input.includes('password') || input.includes('strong password') || input.includes('credential')) {
      responseText = `### 🔑 Credential Security Guidelines
      
Weak or recycled passwords are the root cause of over 80% of data breaches.

**Password Rules to Live By:**
1. **Length beats complexity**: A long passphrase (e.g., \`correct-horse-battery-staple\`) is harder to crack via brute-force than a short complex one (e.g., \`P@$$w0rd!\`). Aim for **12-16 characters**.
2. **Never reuse passwords**: Each account must have a unique password. If one site gets breached, attackers will automatically "credential stuff" your username into other services.
3. **Use a Password Manager**: Password managers securely store and generate random, high-entropy passwords so you don't have to memorize them.
4. **Enable Multi-Factor Authentication (MFA)**: This blocks 99% of automated credential-based attacks.`;
    }
    else if (input.includes('wifi') || input.includes('wi-fi') || input.includes('public wifi') || input.includes('hotspot')) {
      responseText = `### 📶 Public Wi-Fi Hazards
      
Public Wi-Fi networks (airports, cafes, hotels) are inherently insecure and vulnerable to "Man-in-the-Middle" (MitM) attacks.

**Protection Measures:**
1. **Use a VPN**: Virtual Private Networks encrypt all traffic between your device and the VPN server, protecting your credentials and session cookies.
2. **Disable Auto-Connect**: Turn off automatic connection to open Wi-Fi networks in your device settings.
3. **Check for HTTPS**: Ensure the padlock icon is active in your browser bar. Never enter login credentials or payment info on a site serving non-HTTPS pages on public networks.
4. **Prefer Cellular Data**: If you must access sensitive corporate accounts, tether your device to your mobile hotspot instead.`;
    }
    else if (input.includes('firewall') || input.includes('vpn') || input.includes('network')) {
      responseText = `### 🌐 Network Security Principles
      
Securing your network perimeter is crucial for both remote work and on-premise operations.

*   **Firewalls**: Act as a filter between your network and the internet, inspecting incoming and outgoing traffic based on pre-defined security rules.
*   **VPNs (Virtual Private Networks)**: Establish a secure, encrypted tunnel from your workstation to the corporate intranet, shielding data in transit from local eavesdroppers.
*   **Best Practices**: Keep router firmware updated, disable default admin credentials, and segment your home network if you host smart devices (IoT) alongside work machines.`;
    }
    else if (input.includes('social engineering') || input.includes('scam') || input.includes('impersonate')) {
      responseText = `### 👥 Social Engineering & Human Manipulation
      
Social engineering bypasses technical controls by exploiting human psychology (trust, fear, urgency, curiosity).

**Common Techniques:**
1. **Pretexting**: Creating a fabricated scenario (e.g., "Hi, I am calling from the IT department and need your password to update your system").
2. **Baiting**: Leaving malware-infected USB sticks in corporate common areas, hoping a curious employee plugs it in.
3. **Tailgating**: Following an authorized employee through a locked door to gain physical access.
4. **Prevention Tip**: Always verify requests for credentials or financial transfers through an independent channel (e.g., call the colleague back on their official listed phone number).`;
    }
    else if (input.includes('who are you') || input.includes('help') || input.includes('introduce') || input.includes('cyberguard')) {
      responseText = `### Hello, I am CyberGuard AI! 🤖
      
I am your dedicated cybersecurity virtual assistant. My mission is to help you learn security concepts, analyze potential threats, and answer queries regarding online safety.

**How to interact with me:**
*   Ask about **passwords** ("How do I create a strong password?")
*   Analyze message safety ("I received an email asking for immediate action, is it phishing?")
*   Learn threat concepts ("Explain what ransomware does.")
*   Inquire about network security ("What is the difference between a firewall and a VPN?")`;
    }
    else {
      responseText = `### CyberGuard AI Security Advisor
      
Thank you for reaching out. I've analyzed your question: *"${message}"*.

To maintain top security:
1. **Validate inputs**: Do not follow links or input credentials unless you've confirmed the integrity of the source.
2. **Review your lessons**: Head over to the **Courses** page to learn the core foundations of Cybersecurity, Password Management, and Phishing awareness.
3. **Take a Quiz**: Test your knowledge on these concepts to raise your security score.

*If you need specific help regarding passwords, phishing, malware, public Wi-Fi, firewalls, or social engineering, let me know!*`;
    }

    res.json({
      success: true,
      sender: 'CyberGuard AI',
      message: responseText
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
