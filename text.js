let display = '0';
        let previousValue = null;
        let operation = null;
        let waitingForOperand = false;
        let memory = 0;
        let angleMode = 'DEG';
        let shiftMode = false;
        let alphaMode = false;
        let history = [];

        // DOM elements
        const mainLine = document.getElementById('mainLine');
        const secondLine = document.getElementById('secondLine');
        const memoryIndicator = document.getElementById('memoryIndicator');
        const angleIndicator = document.getElementById('angleIndicator');
        const shiftIndicator = document.getElementById('shiftIndicator');
        const alphaIndicator = document.getElementById('alphaIndicator');

        function updateDisplay() {
            mainLine.textContent = display;
            secondLine.textContent = operation && previousValue !== null ? `${previousValue} ${operation}` : '';
            memoryIndicator.textContent = memory !== 0 ? 'M' : '';
            angleIndicator.textContent = angleMode;
            
            shiftIndicator.classList.toggle('active', shiftMode);
            alphaIndicator.classList.toggle('active', alphaMode);
        }

        function toRadians(angle) {
            if (angleMode === 'DEG') return angle * (Math.PI / 180);
            if (angleMode === 'GRAD') return angle * (Math.PI / 200);
            return angle;
        }

        function fromRadians(angle) {
            if (angleMode === 'DEG') return angle * (180 / Math.PI);
            if (angleMode === 'GRAD') return angle * (200 / Math.PI);
            return angle;
        }

        function calculate(firstOperand, secondOperand, operation) {
            const first = parseFloat(firstOperand);
            const second = parseFloat(secondOperand);
            
            switch (operation) {
                case '+': return first + second;
                case '-': return first - second;
                case '×': return first * second;
                case '÷': return second !== 0 ? first / second : 'Math ERROR';
                case '^': return Math.pow(first, second);
                default: return second;
            }
        }

        function inputNumber(num) {
            if (waitingForOperand) {
                display = String(num);
                waitingForOperand = false;
            } else {
                display = display === '0' ? String(num) : display + num;
            }
            updateDisplay();
        }

        function inputDecimal() {
            if (waitingForOperand) {
                display = '0.';
                waitingForOperand = false;
            } else if (display.indexOf('.') === -1) {
                display = display + '.';
            }
            updateDisplay();
        }

        function clear() {
            display = '0';
            updateDisplay();
        }

        function clearAll() {
            display = '0';
            previousValue = null;
            operation = null;
            waitingForOperand = false;
            shiftMode = false;
            alphaMode = false;
            updateDisplay();
        }

        function backspace() {
            if (display.length > 1 && display !== 'Math ERROR') {
                display = display.slice(0, -1);
            } else {
                display = '0';
            }
            updateDisplay();
        }

        function performOperation(nextOperation) {
            const inputValue = parseFloat(display);

            if (previousValue === null) {
                previousValue = inputValue;
            } else if (operation) {
                const currentValue = previousValue || 0;
                const newValue = calculate(currentValue, inputValue, operation);
                
                if (typeof newValue === 'string') {
                    display = newValue;
                    previousValue = null;
                    operation = null;
                    waitingForOperand = true;
                    updateDisplay();
                    return;
                }

                display = String(newValue);
                previousValue = newValue;
            }

            waitingForOperand = true;
            operation = nextOperation;
            updateDisplay();
        }

        function performEquals() {
            if (operation && previousValue !== null) {
                const inputValue = parseFloat(display);
                const newValue = calculate(previousValue, inputValue, operation);
                
                display = typeof newValue === 'string' ? newValue : String(newValue);
                previousValue = null;
                operation = null;
                waitingForOperand = true;
                updateDisplay();
            }
        }

        // Theme toggle
        const themeButton = document.getElementById("themeButton");
        let darkMode = true;

        themeButton.addEventListener("click", () => {
            document.body.classList.toggle("light-mode");
            darkMode = !darkMode;
            themeButton.textContent = darkMode ? "🌙 Dark Mode" : "☀️ Light Mode";
        });

        updateDisplay();
        
        function performFunction(func) {
            const value = parseFloat(display);
            let result;

            switch (func) {
                case 'sin':
                    result = shiftMode ? fromRadians(Math.asin(value)) : Math.sin(toRadians(value));
                    break;
                case 'cos':
                    result = shiftMode ? fromRadians(Math.acos(value)) : Math.cos(toRadians(value));
                    break;
                case 'tan':
                    result = shiftMode ? fromRadians(Math.atan(value)) : Math.tan(toRadians(value));
                    break;
                case 'ln':
                    result = shiftMode ? Math.exp(value) : Math.log(value);
                    break;
                case 'log':
                    result = shiftMode ? Math.pow(10, value) : Math.log10(value);
                    break;
                case '√':
                    result = shiftMode ? value * value : Math.sqrt(value);
                    break;
                case 'x²':
                    result = shiftMode ? Math.sqrt(value) : value * value;
                    break;
                case 'x³':
                    result = Math.pow(value, 3);
                    break;
                case 'x⁻¹':
                    result = shiftMode ? factorial(Math.floor(value)) : 1 / value;
                    break;
                default:
                    return;
            }

            if (isNaN(result) || !isFinite(result)) {
                display = 'Math ERROR';
            } else {
                display = String(result);
            }
            waitingForOperand = true;
            shiftMode = false;
            alphaMode = false;
            updateDisplay();
        }

        function factorial(n) {
            if (n === 0 || n === 1) return 1;
            if (n > 69) return Infinity;
            let result = 1;
            for (let i = 2; i <= n; i++) {
                result *= i;
            }
            return result;
        }

        function shift() {
            shiftMode = !shiftMode;
            alphaMode = false;
            updateDisplay();
        }

        function alpha() {
            alphaMode = !alphaMode;
            shiftMode = false;
            updateDisplay();
        }

        function mode() {
            angleMode = angleMode === 'DEG' ? 'RAD' : angleMode === 'RAD' ? 'GRAD' : 'DEG';
            updateDisplay();
        }

        function toggleSign() {
            if (display !== '0' && display !== 'Math ERROR') {
                display = display.startsWith('-') ? display.slice(1) : '-' + display;
                updateDisplay();
            }
        }

        function replay() {
            // Placeholder for replay function
        }

        // Keyboard support
        document.addEventListener('keydown', (event) => {
            const key = event.key;
            
            if (key >= '0' && key <= '9') {
                inputNumber(key);
            } else if (key === '.') {
                inputDecimal();
            } else if (key === '+') {
                performOperation('+');
            } else if (key === '-') {
                performOperation('-');
            } else if (key === '*') {
                performOperation('×');
            } else if (key === '/') {
                event.preventDefault();
                performOperation('÷');
            } else if (key === 'Enter' || key === '=') {
                performEquals();
            } else if (key === 'Escape') {
                clearAll();
            } else if (key === 'Backspace') {
                backspace();
            }
        });

        // Initialize
        updateDisplay();