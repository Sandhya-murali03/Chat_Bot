document.addEventListener('DOMContentLoaded', () => {
    // --- UI Elements ---
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const startChatBtn = document.getElementById('startChatBtn');
    const restartChatBtn = document.getElementById('restartChatBtn');
    const restartBtnSidebar = document.getElementById('restartBtnSidebar');
    const welcomeScreen = document.getElementById('welcomeScreen');
    const chatScreen = document.getElementById('chatScreen');
    const chatWindow = document.getElementById('chatWindow');
    const quickRepliesContainer = document.getElementById('quickReplies');
    
    // --- State Variables ---
    let currentStep = 0;
    let userData = {
        stream: '',
        interest: '',
        goal: ''
    };

    // --- Chatbot Flow Logic ---
    const chatFlow = [
        {
            // Step 0: Stream
            question: "Hi there! 👋 I'm PathFinder AI. I'm here to help you discover the perfect career path after your 12th grade. First, which stream did you study?",
            options: ["Science (PCM/PCB)", "Commerce", "Arts/Humanities"],
            field: "stream"
        },
        {
            // Step 1: Interests (Dynamic based on stream)
            question: "Great choice! What are you most interested in exploring?",
            getOptions: (stream) => {
                if (stream.includes("Science")) {
                    return ["Technology & Coding", "Medical & Healthcare", "Research & Analytics", "Engineering & Hardware"];
                } else if (stream.includes("Commerce")) {
                    return ["Finance & Accounting", "Business & Management", "Marketing & Sales", "Economics"];
                } else {
                    return ["Design & Creativity", "Law & Justice", "Media & Journalism", "Psychology & Sociology"];
                }
            },
            field: "interest"
        },
        {
            // Step 2: Goal
            question: "Awesome! And what is your ultimate career goal or preferred job style?",
            options: ["Corporate / High Salary", "Creative / Freelance", "Helping Others / Social Work", "Government / Stable Job"],
            field: "goal"
        }
    ];

    // --- Comprehensive Career Database ---
    const careerDB = {
        "Science": {
            "Technology & Coding": {
                courses: ["B.Tech in Computer Science", "BCA (Bachelor of Computer Applications)", "B.Sc Information Technology"],
                careers: ["Software Developer", "AI/ML Engineer", "Data Scientist", "Cybersecurity Expert"]
            },
            "Medical & Healthcare": {
                courses: ["MBBS", "BDS (Dentistry)", "B.Sc Nursing", "B.Pharma", "Biotechnology"],
                careers: ["Doctor / Surgeon", "Pharmacist", "Biotechnologist", "Healthcare Administrator"]
            },
            "Research & Analytics": {
                courses: ["B.Sc Physics/Math", "Integrated M.Sc", "Data Science Degree"],
                careers: ["Research Scientist", "Data Analyst", "Professor", "Statistician"]
            },
            "Engineering & Hardware": {
                courses: ["B.Tech Mechanical", "B.Tech Civil", "B.Tech Electronics & Communication"],
                careers: ["Mechanical Engineer", "Civil Engineer", "VLSI Designer", "Robotics Engineer"]
            }
        },
        "Commerce": {
            "Finance & Accounting": {
                courses: ["CA (Chartered Accountancy)", "B.Com (Hons)", "CFA (Chartered Financial Analyst)", "CS (Company Secretary)"],
                careers: ["Chartered Accountant", "Financial Analyst", "Investment Banker", "Auditor"]
            },
            "Business & Management": {
                courses: ["BBA (Bachelor of Business Admin)", "BMS", "Integrated MBA"],
                careers: ["Business Operations Manager", "HR Manager", "Entrepreneur", "Consultant"]
            },
            "Marketing & Sales": {
                courses: ["BBA in Marketing", "Digital Marketing Certification", "B.Com"],
                careers: ["Digital Marketer", "Brand Manager", "Sales Executive", "SEO Expert"]
            },
            "Economics": {
                courses: ["B.A. Economics", "B.Sc Economics"],
                careers: ["Economist", "Policy Analyst", "Actuary", "Market Researcher"]
            }
        },
        "Arts": {
            "Design & Creativity": {
                courses: ["B.Des (Bachelor of Design)", "B.F.A (Fine Arts)", "Animation & VFX", "Fashion Design"],
                careers: ["UI/UX Designer", "Graphic Designer", "Animator", "Fashion Designer"]
            },
            "Law & Justice": {
                courses: ["BA LLB", "BBA LLB"],
                careers: ["Lawyer", "Corporate Counsel", "Judge", "Legal Advisor"]
            },
            "Media & Journalism": {
                courses: ["BMM (Mass Media)", "BJMC (Journalism)", "BA in Mass Communication"],
                careers: ["Journalist", "Content Writer", "PR Specialist", "Filmmaker"]
            },
            "Psychology & Sociology": {
                courses: ["BA Psychology", "BA Sociology", "MSW (Master of Social Work)"],
                careers: ["Clinical Psychologist", "Counselor", "Social Worker", "HR Specialist"]
            }
        }
    };

    // --- Theme Toggle Logic ---
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        themeIcon.className = newTheme === 'dark' ? 'ri-sun-line' : 'ri-moon-line';
    });

    // --- Navigation Logic ---
    startChatBtn.addEventListener('click', () => {
        welcomeScreen.classList.remove('active');
        chatScreen.classList.add('active');
        // Initial delay before first message
        setTimeout(() => {
            startConversation();
        }, 600);
    });

    const restartChat = () => {
        chatWindow.innerHTML = '';
        quickRepliesContainer.innerHTML = '';
        currentStep = 0;
        userData = { stream: '', interest: '', goal: '' };
        
        if(!chatScreen.classList.contains('active')) {
            welcomeScreen.classList.remove('active');
            chatScreen.classList.add('active');
        }
        
        startConversation();
    };

    restartChatBtn.addEventListener('click', restartChat);
    restartBtnSidebar.addEventListener('click', (e) => {
        e.preventDefault();
        restartChat();
    });

    // --- Chat Rendering Functions ---
    function startConversation() {
        showBotTyping().then(() => {
            askQuestion(currentStep);
        });
    }

    function addMessage(text, sender, isHTML = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = sender === 'bot' ? '<i class="ri-robot-2-fill"></i>' : '<i class="ri-user-smile-line"></i>';
        
        const content = document.createElement('div');
        content.className = 'message-content';
        
        if (isHTML) {
            content.innerHTML = text;
        } else {
            content.innerText = text;
        }

        msgDiv.appendChild(avatar);
        msgDiv.appendChild(content);
        chatWindow.appendChild(msgDiv);
        scrollToBottom();
    }

    function showBotTyping() {
        return new Promise(resolve => {
            const msgDiv = document.createElement('div');
            msgDiv.className = `message bot typing-msg`;
            
            const avatar = document.createElement('div');
            avatar.className = 'message-avatar';
            avatar.innerHTML = '<i class="ri-robot-2-fill"></i>';
            
            const content = document.createElement('div');
            content.className = 'message-content';
            content.innerHTML = `
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            `;

            msgDiv.appendChild(avatar);
            msgDiv.appendChild(content);
            chatWindow.appendChild(msgDiv);
            scrollToBottom();

            // Simulate network delay based on math random
            const delay = 1000 + Math.random() * 800;
            setTimeout(() => {
                msgDiv.remove();
                resolve();
            }, delay);
        });
    }

    function askQuestion(stepIndex) {
        const step = chatFlow[stepIndex];
        addMessage(step.question, 'bot');
        
        let options = [];
        if (typeof step.options === 'function' || step.getOptions) {
            options = step.getOptions(userData.stream);
        } else {
            options = step.options;
        }
        
        renderQuickReplies(options, step.field);
    }

    function renderQuickReplies(options, field) {
        quickRepliesContainer.innerHTML = '';
        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'reply-btn';
            btn.innerText = opt;
            
            // Add slight staggered animation to buttons
            btn.style.animation = `slideUpFade 0.3s ease forwards`;
            
            btn.addEventListener('click', () => handleUserReply(opt, field));
            quickRepliesContainer.appendChild(btn);
        });
    }

    function handleUserReply(replyText, field) {
        // Clear options immediately
        quickRepliesContainer.innerHTML = '';
        
        // Save to state
        userData[field] = replyText;
        
        // Render user message
        addMessage(replyText, 'user');
        
        // Advance step
        currentStep++;
        
        if (currentStep < chatFlow.length) {
            showBotTyping().then(() => {
                askQuestion(currentStep);
            });
        } else {
            showBotTyping().then(() => {
                generateRecommendation();
            });
        }
    }

    function getStreamKey(streamRaw) {
        if (streamRaw.includes('Science')) return 'Science';
        if (streamRaw.includes('Commerce')) return 'Commerce';
        return 'Arts';
    }

    function generateRecommendation() {
        const streamKey = getStreamKey(userData.stream);
        const interestKey = userData.interest;
        
        let data = { courses: ["General Degree"], careers: ["Various Opportunities"] };
        
        if (careerDB[streamKey] && careerDB[streamKey][interestKey]) {
            data = careerDB[streamKey][interestKey];
        }

        const summaryText = `
            Based on your profile, you studied <strong>${streamKey}</strong>, have an interest in <strong>${interestKey}</strong>, and prefer a <strong>${userData.goal}</strong> environment. 🎯
            <br><br>Here are your personalized career recommendations:
            
            <div class="career-card">
                <h4><i class="ri-book-open-line"></i> Top Courses & Degrees</h4>
                <ul>
                    ${data.courses.map(c => `<li>${c}</li>`).join('')}
                </ul>
            </div>

            <div class="career-card">
                <h4><i class="ri-briefcase-line"></i> Potential Career Paths</h4>
                <ul>
                    ${data.careers.map(c => `<li>${c}</li>`).join('')}
                </ul>
            </div>
            
            <br>
            <p>Remember, this is just a starting point. Choose a path that aligns with your passion! 🚀</p>
        `;

        addMessage(summaryText, 'bot', true);
        
        // Render post-completion actions
        setTimeout(() => {
            renderQuickReplies(["Start Over", "Explore More Options"], "final");
            
            const btns = quickRepliesContainer.querySelectorAll('.reply-btn');
            btns[0].addEventListener('click', restartChat);
            btns[1].addEventListener('click', () => {
                quickRepliesContainer.innerHTML = '';
                addMessage("Explore More Options", 'user');
                showBotTyping().then(() => {
                    addMessage("You can explore different combinations by starting over and selecting different streams or interests!", 'bot');
                    setTimeout(() => {
                        renderQuickReplies(["Start Over"], "final");
                        quickRepliesContainer.querySelector('.reply-btn').addEventListener('click', restartChat);
                    }, 500);
                });
            });
        }, 1200);
    }

    function scrollToBottom() {
        chatWindow.scrollTop = chatWindow.scrollHeight;
    }
});
