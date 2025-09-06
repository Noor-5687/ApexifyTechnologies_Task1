class Calculator {
    constructor() {
        this.currentInput = '0';
        this.calculationHistory = '';
        this.lastResult = null;
        this.parenthesesCount = 0;
        this.resultElement = document.getElementById('result');
        this.calculationElement = document.getElementById('calculation');
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardInput(e);
        });

        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }

    handleKeyboardInput(e) {
        const key = e.key;
        
        if (key >= '0' && key <= '9') {
            this.appendNumber(key);
        }
        else if (key === '.') {
            this.appendDecimal();
        }
        else if (['+', '-', '*', '/', '%'].includes(key)) {
            this.appendOperation(key);
        }
        else if (key === '(' || key === ')') {
            this.appendParenthesis(key);
        }
        else if (key === 'Enter' || key === '=') {
            e.preventDefault();
            this.calculate();
        }
        else if (key === 'Escape') {
            this.clearAll();
        }
        else if (key === 'Backspace') {
            this.deleteLast();
        }
    }

    updateDisplay() {
        this.resultElement.textContent = this.currentInput;
        this.calculationElement.textContent = this.calculationHistory;
        this.resultElement.classList.remove('error');
    }

    showError() {
        this.resultElement.classList.add('error');
        this.resultElement.textContent = 'Error';
        setTimeout(() => {
            this.resultElement.classList.remove('error');
            this.resultElement.textContent = this.currentInput;
        }, 1000);
    }

    formatResult(result) {
        let str = result.toString();
        if (str.indexOf('.') !== -1) {
            str = str.replace(/\.?0+$/, '');
        }
        return str;
    }

    appendNumber(number) {
        if (this.currentInput === '0' && number !== '0') {
            this.currentInput = number;
        } else if (this.currentInput === '-0' && number !== '0') {
            this.currentInput = '-' + number;
        } else {
            this.currentInput += number;
        }
        this.updateDisplay();
    }

    appendDecimal() {
        if (!this.currentInput.includes('.')) {
            this.currentInput += '.';
        }
        this.updateDisplay();
    }

    appendOperation(operator) {
        if (this.currentInput === '0' && this.calculationHistory === '' && this.lastResult !== null) {
            this.calculationHistory = this.lastResult;
        }
        if (this.currentInput !== '0' && this.currentInput !== '-0') {
            this.calculationHistory += this.currentInput;
        }
        const lastChar = this.calculationHistory.slice(-1);
        if (['+', '-', '*', '/', '%'].includes(lastChar)) {
            this.calculationHistory = this.calculationHistory.slice(0, -1);
        }
        this.calculationHistory += operator;
        this.currentInput = '0';
        this.updateDisplay();
    }

    appendParenthesis(parenthesis) {
        if (parenthesis === '(') {
            if (this.currentInput !== '0' && this.currentInput !== '-0') {
                this.calculationHistory += this.currentInput;
            }
            
            const lastChar = this.calculationHistory.slice(-1);
            if (/[\d)]/.test(lastChar)) {
                this.calculationHistory += '*';
            }
            
            this.calculationHistory += '(';
            this.parenthesesCount++;
            this.currentInput = '0';
        } 
        else if (parenthesis === ')') {
            if (this.parenthesesCount > 0) {
                if (this.currentInput !== '0' && this.currentInput !== '-0') {
                    this.calculationHistory += this.currentInput;
                }
                this.calculationHistory += ')';
                this.parenthesesCount--;
                this.currentInput = '0';
            }
        }
        this.updateDisplay();
    }

    clearAll() {
        this.currentInput = '0';
        this.calculationHistory = '';
        this.lastResult = null;
        this.parenthesesCount = 0;
        this.updateDisplay();
    }

    deleteLast() {
        if (this.currentInput.length === 1 || (this.currentInput.length === 2 && this.currentInput.startsWith('-'))) {
            this.currentInput = '0';
        } else {
            this.currentInput = this.currentInput.slice(0, -1);
        }
        this.updateDisplay();
    }

    calculate() {
        try {
            let expression = this.calculationHistory;
            
            if (this.currentInput !== '0' && this.currentInput !== '-0') {
                expression += this.currentInput;
            }
            
            while (this.parenthesesCount > 0) {
                expression += ')';
                this.parenthesesCount--;
            }
            
            expression = expression.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
            
            expression = this.cleanExpression(expression);
            
            if (!this.isValidExpression(expression)) {
                throw new Error('Invalid expression');
            }
            
            const result = new Function('return ' + expression)();
            
            if (!isFinite(result)) {
                throw new Error('Invalid result');
            }
            
            const formattedResult = this.formatResult(result);
            
            this.calculationHistory = expression + '=';
            this.currentInput = formattedResult;
            this.lastResult = formattedResult;
            this.updateDisplay();
            
        } catch (error) {
            this.showError();
        }
    }

    cleanExpression(expression) {
        expression = expression.replace(/([+\-*/%])+/g, (match) => {
            if (match.includes('-') && match.length % 2 === 1) {
                return '-';
            }
            return match.slice(-1);
        });
        
        expression = expression.replace(/(\d+)\(/g, '$1*(');
        expression = expression.replace(/\)(\d+)/g, ')*$1');
        expression = expression.replace(/\)\(/g, ')*(');
        
        expression = expression.replace(/[+\-*/%]+$/, '');
        
        return expression;
    }

    isValidExpression(expression) {
        let parentheses = 0;
        for (let char of expression) {
            if (char === '(') parentheses++;
            if (char === ')') parentheses--;
            if (parentheses < 0) return false;
        }
        
        if (parentheses !== 0) {
            this.showError();
            return false;
        }
        
        if (/\(\)/.test(expression)) {
            return false;
        }
        
        if (/[+\-*/%][+\-*/%]/.test(expression)) {
            return false;
        }
        
        return true;
    }

    calculatePercentage() {
        try {
            let value = parseFloat(this.currentInput);
            if (!isNaN(value)) {
                this.currentInput = (value / 100).toString();
                this.updateDisplay();
            }
        } catch (error) {
            this.showError();
        }
    }

    calculateFactorial() {
        try {
            let num = parseInt(this.currentInput);
            if (num < 0 || isNaN(num)) {
                throw new Error('Invalid input');
            }
            
            let result = 1;
            for (let i = 2; i <= num; i++) {
                result *= i;
            }
            
            this.currentInput = result.toString();
            this.updateDisplay();
        } catch (error) {
            this.showError();
        }
    }

    calculateSquare() {
        try {
            let num = parseFloat(this.currentInput);
            if (isNaN(num)) {
                throw new Error('Invalid input');
            }
            
            this.currentInput = (num * num).toString();
            this.updateDisplay();
        } catch (error) {
            this.showError();
        }
    }
}

let calculator;

function appendNumber(number) {
    calculator.appendNumber(number);
}

function appendDecimal() {
    calculator.appendDecimal();
}

function appendOperation(operator) {
    calculator.appendOperation(operator);
}

function appendParenthesis(parenthesis) {
    calculator.appendParenthesis(parenthesis);
}

function clearAll() {
    calculator.clearAll();
}

function deleteLast() {
    calculator.deleteLast();
}

function calculate() {
    calculator.calculate();
}

function calculatePercentage() {
    calculator.calculatePercentage();
}

function calculateFactorial() {
    calculator.calculateFactorial();
}

function calculateSquare() {
    calculator.calculateSquare();
}

document.addEventListener('DOMContentLoaded', () => {
    calculator = new Calculator();
});