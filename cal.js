let currentInput = "";

function appendToDisplay(value) {
    currentInput += value;
    document.getElementById('infix-display').value = currentInput;
}

function clearDisplay() {
    currentInput = "";
    document.getElementById('infix-display').value = "";
    document.getElementById('answer-display').value = "";
    document.getElementById('postfix-display').value = "";
}

function deleteLast() {
    currentInput = currentInput.slice(0, -1);
    document.getElementById('infix-display').value = currentInput;
}

function negate() {
    if (currentInput.length === 0) {
        currentInput = "-";
    } else {
        if (currentInput.charAt(0) === '-') {
            currentInput = currentInput.substring(1);
        } else {
            currentInput = "-" + currentInput;
        }
    }
    document.getElementById('infix-display').value = currentInput;
}

function hasOperator(userInput) {
    let validInput = ["\\^", "\\(", "\\)", "\\*", "/", "\\+", "-"];
    let check = new RegExp(validInput.join("|"));
    return check.test(userInput);
}

function invalidOps(userInput) {
    let twoConsec = "([+\\*\\/\\^]{2,})";
    let threeConsecMin = "(-{3,})";
    let minBetweenOps = "([+\\*\\/\\^]{1}-[+\\*\\/\\^]{1})";
    let minBeforeOps = "-(?=[+\\*\\/\\^])";
    let invOps = new RegExp(twoConsec + "|" + threeConsecMin + "|" + minBetweenOps + "|" + minBeforeOps);
    return invOps.test(userInput);
}

function isNotNum(userInput) {
    let lastItem = userInput[userInput.length - 1];
    let firstItem = userInput[0];
    return (isNaN(lastItem) || (isNaN(firstItem) && firstItem !== "-"));
}

function isValidInput(userInput) {
    if (userInput === "" || userInput.length <= 1) return false;
    if (isNotNum(userInput)) return false;
    if (!hasOperator(userInput)) return false;
    if (invalidOps(userInput)) return false;
    return true;
}

function toPostfix(input) {
    let operators = {"^": 1, "*": 2, "/": 2, "+": 3, "-": 3};
    let postfix = [];
    let opList = [];
    let newNum = "";
    let prev = null;
    let rightAssoc = {"^": true};

    for (let x of input) {
        if (!isNaN(x) || x === ".") {
            newNum += x;
        } else if (x === "-" && (prev === null || ["(", "^", "*", "/", "+", "-"].includes(prev))) {
            newNum += x;
        } else if (x === "(") {
            opList.push(x);
        } else if (x === ")") {
            if (newNum.length > 0) {
                postfix.push(newNum);
                newNum = "";
            }
            while (opList.length > 0 && opList[opList.length - 1] !== "(") {
                let parenthesis = opList.pop();
                postfix.push(parenthesis);
            }
            opList.pop();
        } else {
            if (newNum.length > 0) {
                postfix.push(newNum);
                newNum = "";
            }
            while (opList.length > 0 && opList[opList.length - 1] !== "(" &&
                ((!rightAssoc[x] && operators[x] >= operators[opList[opList.length - 1]]) ||
                (rightAssoc[x] && operators[x] > operators[opList[opList.length - 1]]))) {
                postfix.push(opList.pop());
            }
            opList.push(x);
        }
        prev = x;
    }

    if (newNum.length > 0) {
        postfix.push(newNum);
    }

    while (opList.length > 0) {
        let lastOps = opList.pop();
        postfix.push(lastOps);
    }

    return postfix;
}

function evaluatePostfix(postfixTokens) {
    let stack = [];

    postfixTokens.forEach(token => {
        if (!isNaN(token)) {
            stack.push(parseFloat(token));
        } else {
            let b = stack.pop();
            let a = stack.pop();
            switch (token) {
                case "+": stack.push(a + b); break;
                case "-": stack.push(a - b); break;
                case "*": stack.push(a * b); break;
                case "/": stack.push(a / b); break;
                case "^": stack.push(Math.pow(a, b)); break;
            }
        }
    });
    return stack.pop();
}

function calculateResult() {
    try {
        if (!isValidInput(currentInput)) {
            document.getElementById('answer-display').value = "Invalid";
            return;
        }

        let postfixTokens = toPostfix(currentInput);
        let result = evaluatePostfix(postfixTokens);
        
        document.getElementById('postfix-display').value = postfixTokens.join(" ");
        document.getElementById('answer-display').value = result;
        
    } catch (e) {
        document.getElementById('answer-display').value = "Error";
        document.getElementById('postfix-display').value = "";
    }
}