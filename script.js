document.addEventListener('DOMContentLoaded', () => {
    // Header scroll effect
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (header && window.scrollY > 50) {
            header.classList.add('scrolled');
        } else if (header) {
            header.classList.remove('scrolled');
        }
    });

    // Currency Input Formatter
    const currencyInputs = document.querySelectorAll('.currency-input');
    currencyInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = this.value.replace(/\D/g, '');
            if (value !== '') {
                this.value = new Intl.NumberFormat('es-CO').format(parseInt(value, 10));
            } else {
                this.value = '';
            }
        });
    });

    // GSAP Animations
    gsap.registerPlugin(ScrollTrigger);

    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu');
    const navLinksContainer = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-links a');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinksContainer.classList.toggle('active');
            mobileMenuBtn.classList.toggle('is-active');
        });

        // Close menu when clicking a link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navLinksContainer.classList.remove('active');
                mobileMenuBtn.classList.remove('is-active');
            });
        });
    }

    // Dramatic Hero Section Animations
    gsap.from('.hero-content h1', {
        y: 100,
        rotateX: -45,
        opacity: 0,
        duration: 1.5,
        ease: 'expo.out',
        skewY: 10,
        scale: 0.8
    });

    gsap.from('.hero-content p', {
        y: 60,
        opacity: 0,
        duration: 1.2,
        delay: 0.5,
        ease: 'power4.out'
    });

    // Mouse Parallax for Hero section
    const hero = document.getElementById('hero');
    hero.addEventListener('mousemove', (e) => {
        const { clientX: x, clientY: y } = e;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        
        const moveX = (x - centerX) / 40;
        const moveY = (y - centerY) / 40;

        gsap.to('.hero-content', {
            x: moveX,
            y: moveY,
            rotateY: moveX / 5,
            rotateX: -moveY / 5,
            duration: 1,
            ease: 'power2.out'
        });

        gsap.to('.hero-shapes', {
            x: -moveX * 2,
            y: -moveY * 2,
            duration: 1,
            ease: 'power2.out'
        });
    });

    gsap.to('.shape-1', {
        x: 50,
        y: 50,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
    });

    gsap.to('.shape-2', {
        x: -40,
        y: 10,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 1
    });

    // Scroll Reveal for all sections
    const reveals = document.querySelectorAll('.scroll-reveal');
    reveals.forEach(el => {
        gsap.from(el, {
            scrollTrigger: {
                trigger: el,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            y: 30,
            opacity: 0,
            duration: 0.8,
            ease: 'power2.out'
        });
    });

    // Insurance Wheel Logic
    const wheelItems = document.querySelectorAll('.wheel-item');
    const infoDisplay = document.getElementById('insurance-detail');
    const defaultInfo = "Pasa el cursor sobre una categoría para ver su importancia.";

    if (wheelItems.length > 0 && infoDisplay) {
        wheelItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                const info = item.getAttribute('data-info');
                infoDisplay.textContent = info;
                infoDisplay.style.color = 'var(--secondary)';
            });

            item.addEventListener('mouseleave', () => {
                infoDisplay.textContent = defaultInfo;
                infoDisplay.style.color = '#555';
            });
        });
    }

    // Form Submissions
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"]');
            if (!btn) return;
            const originalText = btn.textContent;
            
            if (form.action && form.action.includes('formspree.io')) {
                btn.textContent = 'Enviando...';
                try {
                    const response = await fetch(form.action, {
                        method: 'POST',
                        body: new FormData(form),
                        headers: { 'Accept': 'application/json' }
                    });
                    if (response.ok) {
                        if (form.id === 'form-diagnostico-plus') {
                            // Cálculo de feedback dinámico
                            const fd = new FormData(form);
                            const parseCurrency = (val) => Number((val || '').replace(/\D/g, '')) || 0;
                            const iMensual = parseCurrency(fd.get('ingreso_mensual'));
                            const iAdicional = parseCurrency(fd.get('ingreso_adicional'));
                            const gFijo = parseCurrency(fd.get('gasto_fijo'));
                            const gVariable = parseCurrency(fd.get('gasto_variable'));
                            const ahorros = parseCurrency(fd.get('ahorro_actual'));
                            const deudas = parseCurrency(fd.get('total_deuda'));
                            const tipoDeuda = fd.get('tipo_deuda') || '';
                            
                            const ingresosTotales = iMensual + iAdicional;
                            const gastosTotales = gFijo + gVariable;
                            const ratioAhorro = ingresosTotales > 0 ? ((ingresosTotales - gastosTotales) / ingresosTotales) * 100 : 0;
                            const mesesSupervivencia = gastosTotales > 0 ? (ahorros / gastosTotales) : 0;

                            let recs = [];
                            
                            // Recomendación 1: Flujo de caja / Ahorro
                            if (gastosTotales > ingresosTotales) {
                                recs.push(`<div style="padding: 15px; border-left: 4px solid #f44336; background: #fff; border-radius: 8px;"><strong>🚨 Alerta Roja en Flujo de Caja:</strong> Tus gastos ($${gastosTotales.toLocaleString()}) superan tus ingresos. Tu prioridad #1 debe ser auditar tus gastos variables y recortar salidas no esenciales inmediatamente.</div>`);
                            } else if (ratioAhorro < 10) {
                                recs.push(`<div style="padding: 15px; border-left: 4px solid #FFB13B; background: #fff; border-radius: 8px;"><strong>⚠️ Potencial de Ahorro Bajo:</strong> Solo te queda un ${ratioAhorro.toFixed(1)}% de tus ingresos a fin de mes. La regla de oro es apuntar al 20%. Intenta aplicar la regla 50/30/20 para reestructurar tu presupuesto.</div>`);
                            } else {
                                recs.push(`<div style="padding: 15px; border-left: 4px solid #4CAF50; background: #fff; border-radius: 8px;"><strong>✅ Excelente Flujo de Caja:</strong> Tienes capacidad de ahorro (${ratioAhorro.toFixed(1)}%). El siguiente paso es asegurarte de que ese excedente esté generando rendimientos y no perdiendo valor por la inflación.</div>`);
                            }

                            // Recomendación 2: Fondo de Emergencia o Deuda
                            if (deudas > 0 && (tipoDeuda.includes('Tarjetas') || tipoDeuda.includes('informales'))) {
                                recs.push(`<div style="padding: 15px; border-left: 4px solid #f44336; background: #fff; border-radius: 8px;"><strong>💳 Atención con la Deuda:</strong> Tienes deudas de alto riesgo ('${tipoDeuda}'). Usa tu excedente mensual para atacar estas deudas agresivamente (método bola de nieve o avalancha) antes de empezar a invertir.</div>`);
                            } else if (mesesSupervivencia < 3) {
                                recs.push(`<div style="padding: 15px; border-left: 4px solid #FFB13B; background: #fff; border-radius: 8px;"><strong>🛡️ Fondo de Emergencia Débil:</strong> Tus ahorros actuales solo cubren ${mesesSupervivencia.toFixed(1)} meses de gastos. Antes de invertir agresivamente, asegúrate de blindarte con al menos 3 a 6 meses de gastos fijos ahorrados en una cuenta líquida de alto rendimiento.</div>`);
                            } else {
                                recs.push(`<div style="padding: 15px; border-left: 4px solid #4CAF50; background: #fff; border-radius: 8px;"><strong>🚀 Base Sólida para Crecer:</strong> Tienes buen capital de respaldo. Es momento de diversificar tus inversiones (Renta fija/variable) alineado a tu objetivo de '${fd.get('tipo_objetivo')}'.</div>`);
                            }

                            document.getElementById('feedback-content').innerHTML = recs.join('');
                            document.querySelector('.diag-form-grid').style.display = 'none';
                            form.querySelector('button[type="submit"]').style.display = 'none';
                            document.getElementById('diagnostico-feedback').style.display = 'block';
                            
                            // Desplazar hacia los resultados
                            document.getElementById('diagnostico-feedback').scrollIntoView({ behavior: 'smooth', block: 'center' });
                        } else {
                            btn.textContent = '¡Recibido con éxito!';
                            btn.style.backgroundColor = '#4CAF50';
                            form.reset();
                            setTimeout(() => {
                                btn.textContent = originalText;
                                btn.style.backgroundColor = '';
                            }, 3000);
                        }
                    } else {
                        btn.textContent = 'Error al procesar';
                        btn.style.backgroundColor = '#f44336';
                        setTimeout(() => {
                            btn.textContent = originalText;
                            btn.style.backgroundColor = '';
                        }, 3000);
                    }
                } catch(error) {
                    btn.textContent = 'Error de conexión';
                    btn.style.backgroundColor = '#f44336';
                }
            } else {
                btn.textContent = '¡Enviado!';
                btn.style.backgroundColor = '#4CAF50';
                form.reset();
            }

            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.backgroundColor = '';
            }, 3000);
        });
    });

    // --- DIAGNÓSTICO FINANCIERO 360 ---
    const diagnosisData = {
        categories: [
            {
                name: "Ahorro",
                icon: "💰",
                questions: [
                    "¿Ahorras al menos el 10% de tus ingresos regularmente?",
                    "¿Tienes un fondo de emergencia para 3-6 meses de gastos?",
                    "¿Tus ahorros tienen metas claras y plazos definidos?"
                ],
                feedback: {
                    green: "¡Excelente! Tienes el hábito del ahorro muy bien integrado.",
                    yellow: "Vas por buen camino, pero puedes fortalecer tu fondo de reserva.",
                    red: "El ahorro es tu primera prioridad a mejorar. Empieza con poco."
                }
            },
            {
                name: "Gasto",
                icon: "💸",
                questions: [
                    "¿Llevas un registro detallado de tus ingresos y gastos?",
                    "¿Planificas tus compras importantes con anticipación?",
                    "¿Vives habitualmente por debajo de tus ingresos totales?"
                ],
                feedback: {
                    green: "Dominas tu flujo de caja. Sabes exactamente a dónde va tu dinero.",
                    yellow: "Tienes control, pero algunos gastos hormiga se te están escapando.",
                    red: "Necesitas un presupuesto urgente para evitar que el dinero se esfume."
                }
            },
            {
                name: "Deuda",
                icon: "💳",
                questions: [
                    "¿Pagas el total de tus tarjetas de crédito cada mes?",
                    "¿Tus deudas de consumo son menores al 30% de tu ingreso?",
                    "¿Evitas usar deuda para gastos que no generan valor?"
                ],
                feedback: {
                    green: "Usas la deuda con inteligencia o te mantienes libre de ella.",
                    yellow: "Cuidado con el endeudamiento, estás cerca del límite saludable.",
                    red: "La deuda te está quitando libertad. Plan de choque necesario."
                }
            },
            {
                name: "Inversión",
                icon: "📈",
                questions: [
                    "¿Conoces tu perfil de riesgo y objetivos de inversión?",
                    "¿Tienes inversiones diversificadas en diferentes activos?",
                    "¿Inviertes de forma sistemática para tu futuro/jubilación?"
                ],
                feedback: {
                    green: "Eres un estratega. Estás haciendo que el dinero trabaje para ti.",
                    yellow: "Ya inviertes, pero te falta diversificación o una estrategia clara.",
                    red: "Tu dinero está perdiendo valor. Es hora de aprender a invertir."
                }
            },
            {
                name: "Protección",
                icon: "🛡️",
                questions: [
                    "¿Cuentas con seguros que cubran salud y vida adecuadamente?",
                    "¿Proteges tu patrimonio (casa, auto) ante riesgos mayores?",
                    "¿Conoces las coberturas reales de tus pólizas actuales?"
                ],
                feedback: {
                    green: "Estás blindado ante imprevistos. Has protegido lo que importa.",
                    yellow: "Tienes coberturas básicas, pero hay huecos peligrosos en tu blindaje.",
                    red: "Estás muy expuesto. Un imprevisto podría arruinar tus finanzas."
                }
            }
        ],
        profiles: [
            { name: "Constructor Novato", range: [15, 35], desc: "Estás dando tus primeros pasos. Es el momento ideal para sentar bases sólidas." },
            { name: "Financista en Formación", range: [36, 55], desc: "Ya tienes buenos hábitos, pero aún hay áreas clave que optimizar para tu libertad." },
            { name: "Maestro Financiero", range: [56, 75], desc: "¡Felicidades! Tienes un control excepcional. Eres un ejemplo de hacedor financiero." }
        ]
    };

    let currentStep = 0;
    const allQuestions = [];
    diagnosisData.categories.forEach(cat => {
        cat.questions.forEach(q => {
            allQuestions.push({ category: cat.name, text: q, icon: cat.icon });
        });
    });

    const userAnswers = new Array(allQuestions.length).fill(0);

    const modal = document.getElementById('diagnosis-modal');
    const questionBox = document.getElementById('question-container');
    const progressBar = document.getElementById('diagnosis-progress-bar');
    const stepIndicator = document.getElementById('step-indicator');
    const nextBtn = document.getElementById('next-btn');
    const prevBtn = document.getElementById('prev-btn');
    const stepperView = document.getElementById('diagnosis-stepper');
    const resultsView = document.getElementById('diagnosis-results');

    window.openDiagnosis = () => {
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
            currentStep = 0;
            userAnswers.fill(0);
            if (stepperView) stepperView.style.display = 'block';
            if (resultsView) resultsView.style.display = 'none';
            renderQuestion();
        }
    };

    window.closeDiagnosis = () => {
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    };

    const renderQuestion = () => {
        const q = allQuestions[currentStep];
        if (!q || !questionBox) return;

        const progress = ((currentStep + 1) / allQuestions.length) * 100;
        if (progressBar) progressBar.style.width = `${progress}%`;
        if (stepIndicator) stepIndicator.textContent = `Paso ${currentStep + 1} de ${allQuestions.length}`;

        questionBox.innerHTML = `
            <div class="category-tag">${q.icon} ${q.category}</div>
            <h3 class="question-text">${q.text}</h3>
            <div class="rating-selector">
                ${[1, 2, 3, 4, 5].map(num => `
                    <button class="rating-btn ${userAnswers[currentStep] === num ? 'active' : ''}" 
                            onclick="selectRating(${num})">${num}</button>
                `).join('')}
            </div>
        `;

        if (prevBtn) prevBtn.style.display = currentStep > 0 ? 'inline-block' : 'none';
        if (nextBtn) {
            nextBtn.textContent = currentStep === allQuestions.length - 1 ? 'Finalizar' : 'Siguiente';
            nextBtn.disabled = userAnswers[currentStep] === 0;
        }
    };

    window.selectRating = (val) => {
        userAnswers[currentStep] = val;
        renderQuestion();
    };

    window.nextStep = () => {
        if (currentStep < allQuestions.length - 1) {
            currentStep++;
            renderQuestion();
        } else {
            showResults();
        }
    };

    window.prevStep = () => {
        if (currentStep > 0) {
            currentStep--;
            renderQuestion();
        }
    };

    const showResults = () => {
        if (stepperView) stepperView.style.display = 'none';
        if (resultsView) resultsView.style.display = 'block';

        const totalScore = userAnswers.reduce((a, b) => a + b, 0);
        const profile = diagnosisData.profiles.find(p => totalScore >= p.range[0] && totalScore <= p.range[1]);

        const profileTitle = document.getElementById('result-profile-title');
        const profileDesc = document.getElementById('result-profile-desc');
        if (profileTitle) profileTitle.textContent = `¡Eres un ${profile.name}!`;
        if (profileDesc) profileDesc.textContent = profile.desc;

        // Reset and fill results grid
        diagnosisData.categories.forEach((cat, idx) => {
            const catScore = userAnswers.slice(idx * 3, idx * 3 + 3).reduce((a, b) => a + b, 0);
            const card = document.querySelector(`.result-category-card[data-cat="${cat.name}"]`);
            if (!card) return;

            const light = card.querySelector('.cat-traffic-light');
            const feedbackText = card.querySelector('.cat-feedback');

            if (light) {
                light.className = 'cat-traffic-light';
                let color = '';
                if (catScore < 8) {
                    color = 'red';
                    if (feedbackText) feedbackText.textContent = cat.feedback.red;
                } else if (catScore < 12) {
                    color = 'yellow';
                    if (feedbackText) feedbackText.textContent = cat.feedback.yellow;
                } else {
                    color = 'green';
                    if (feedbackText) feedbackText.textContent = cat.feedback.green;
                }
                light.classList.add(color);
            }
        });
    };
});
