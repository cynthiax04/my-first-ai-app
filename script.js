class Calculator {
    constructor(previousOperandElement, currentOperandElement, historyListElement, emptyHistoryElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.historyListElement = historyListElement;
        this.emptyHistoryElement = emptyHistoryElement;
        this.history = [];
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
    }

    delete() {
        if (this.currentOperand === '0' || this.currentOperand === 'Error') return;
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if (this.currentOperand === '') this.currentOperand = '0';
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '0' && this.previousOperand === '') return;
        if (this.currentOperand === 'Error') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '0';
    }

    computeScientific(func) {
        let current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        
        let result;
        const expression = `${func}(${current})`;
        
        // Using radians for trigonometric functions, standard in JS
        switch (func) {
            case 'sin':
                result = Math.sin(current);
                break;
            case 'cos':
                result = Math.cos(current);
                break;
            case 'tan':
                result = Math.tan(current);
                break;
            case 'sqrt':
                if (current < 0) {
                    this.currentOperand = 'Error';
                    return;
                }
                result = Math.sqrt(current);
                break;
            default:
                return;
        }
        
        // Handle floating point precision issues nicely
        result = parseFloat(result.toFixed(10));
        
        this.addToHistory(expression, result);
        this.currentOperand = result.toString();
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '/':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.operation = undefined;
                    this.previousOperand = '';
                    return;
                }
                computation = prev / current;
                break;
            case '%':
                computation = prev % current;
                break;
            default:
                return;
        }

        // Handle floating point precision
        computation = parseFloat(computation.toFixed(10));
        
        let opSymbol = this.operation;
        if (opSymbol === '/') opSymbol = '÷';
        if (opSymbol === '*') opSymbol = '×';
        
        const expression = `${prev} ${opSymbol} ${current}`;
        this.addToHistory(expression, computation);

        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
    }

    addToHistory(expression, result) {
        this.history.unshift({ expression, result });
        if (this.history.length > 20) {
            this.history.pop(); // keep history bounded
        }
        this.updateHistoryDisplay();
    }

    clearHistory() {
        this.history = [];
        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        this.historyListElement.innerHTML = '';
        if (this.history.length === 0) {
            this.emptyHistoryElement.style.display = 'block';
        } else {
            this.emptyHistoryElement.style.display = 'none';
            this.history.forEach(item => {
                const li = document.createElement('li');
                li.className = 'history-item';
                li.innerHTML = `
                    <div class="history-expression">${item.expression} =</div>
                    <div class="history-result">${this.getDisplayNumber(item.result)}</div>
                `;
                this.historyListElement.appendChild(li);
            });
        }
    }

    getDisplayNumber(number) {
        if (number === 'Error') return 'Error';
        const stringNumber = number.toString();
        if (stringNumber.includes('e')) return stringNumber; // Scientific notation fallback
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        if (this.currentOperand === 'Error' || this.currentOperand === 'Infinity' || this.currentOperand === 'NaN') {
             this.currentOperandElement.innerText = 'Error';
        } else {
             this.currentOperandElement.innerText = this.getDisplayNumber(this.currentOperand);
        }
        
        if (this.operation != null) {
            let opSymbol = this.operation;
            if (opSymbol === '/') opSymbol = '÷';
            if (opSymbol === '*') opSymbol = '×';
            this.previousOperandElement.innerText = `${this.getDisplayNumber(this.previousOperand)} ${opSymbol}`;
        } else {
            this.previousOperandElement.innerText = '';
        }

        // Add pulse animation
        const displayContainer = document.querySelector('.display');
        if (displayContainer) {
            displayContainer.classList.remove('updated');
            void displayContainer.offsetWidth; // Trigger reflow
            displayContainer.classList.add('updated');
        }
    }
}

const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');
const historyListElement = document.getElementById('history-list');
const emptyHistoryElement = document.getElementById('empty-history');

const calculator = new Calculator(previousOperandElement, currentOperandElement, historyListElement, emptyHistoryElement);

document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', () => {
        // Add a small active class for animation
        button.classList.add('active');
        setTimeout(() => button.classList.remove('active'), 100);

        if (button.classList.contains('number')) {
            calculator.appendNumber(button.dataset.value);
            calculator.updateDisplay();
        } else if (button.classList.contains('operator')) {
            calculator.chooseOperation(button.dataset.value);
            calculator.updateDisplay();
        } else if (button.classList.contains('scientific')) {
            calculator.computeScientific(button.dataset.value);
            calculator.updateDisplay();
        } else if (button.classList.contains('clear')) {
            calculator.clear();
            calculator.updateDisplay();
        } else if (button.classList.contains('delete')) {
            calculator.delete();
            calculator.updateDisplay();
        } else if (button.classList.contains('equals')) {
            calculator.compute();
            calculator.updateDisplay();
        }
    });
});

document.getElementById('clear-history').addEventListener('click', () => {
    calculator.clearHistory();
});

// Keyboard support
document.addEventListener('keydown', e => {
    // Only accept keyboard inputs if no input field is focused
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key >= '0' && e.key <= '9' || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    }
    if (e.key === '=' || e.key === 'Enter') {
        e.preventDefault();
        calculator.compute();
        calculator.updateDisplay();
    }
    if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
    }
    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/' || e.key === '%') {
        calculator.chooseOperation(e.key);
        calculator.updateDisplay();
    }
});
