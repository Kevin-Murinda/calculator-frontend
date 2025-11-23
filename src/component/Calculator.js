import React, {Component} from "react";
import '../Calculator.css';

// Main Calculator component - handles state and logic
class Calculator extends Component{

    // Constructor initializes the component state
    constructor(props) {
        super(props);
        // State holds data that can change over time
        this.state = {
            firstValue:'',
            secondValue:'',
            output:'',
            operation:'',    // stores selected operation (+, -, *, /, etc)
            loading: false, // tracks if API call is in progress
            error: null // stores error messages from API or validation
        };
    }

    // Handle input changes for first and second value fields
    // 'e' is the event object, 'e.target' is the input element
    handleInputChange = (e) => {
        const { name, value } = e.target; // Destructure name and value from input
        // Update state using the input's name attribute
        this.setState({ [name]: value});
    }

    // Handle operation button clicks
    handleOperationClick = (operation) => {
        // Update the operation in state
        this.setState({ operation });
    }

    // Handle equals button - sends data to Spring Boot backend
    handleEquals = async () => {
        const { firstValue, secondValue, operation } = this.state;

        // Validate that we have all required values
        if(!firstValue || !secondValue || !operation){
            // Set error in state
            this.setState({
                error: 'Please enter both values and select an operation',
                output: ''
            });
            return;
        }

        // Clear any previous errors and set loading state
        this.setState({
            loading: true,
            error: null,
            output: 'Calculating...'
        });

        try{
            // Prepare request body matching backend DTO structure
            const requestBody = {
                // Convert string to number
                firstValue: parseFloat(firstValue),
                secondValue: parseFloat(secondValue),
                operation: operation    // Sned operation as-is
            };

            // Make POST request to Spring Boot backend
            const response = await fetch('http://localhost:8080/api/calculator/calculate', {
                method: 'POST', // HTTP method
                headers: {
                    'Content-Type': 'application/json', // Tell server we're sending JSON
                },
                body: JSON.stringify(requestBody)   // Convert JS object to JSON string
            });

            // Parse the JSON response from backend
            const data = await response.json();

            // Check if request was successful (status 200-299)
            if(!response.ok){
                // Handle error responses from backend
                // Backend sends error details in 'message' field
                throw new Error(data.message || 'Calculation failed');
            }

            // Success! Update output with result from backend
            // Backend returns: {firstValue, secondValue, operation, result, message }
            this.setState({
                output: data.result.toString(),
                loading: false,
                error: null
            });

        } catch(error){
            // Handle any errors (such as backend errors, etc.)
            console.error('Error during calculation: ', error);

            this.setState({
                output: '', // clear output on error
                error: error.message || 'Failed to connect to calculator service',
                loading: false  // Stop loading indicator
            });
        }
    }

    // Handle clear button - resets all fields
    handleClear = () => {
        this.setState({
            firstValue:'',
            secondValue:'',
            output: '',
            operation: '',
            loading: false,
            error: null
        });
    }

    render() {
        const { firstValue, secondValue, output, operation, loading, error } = this.state;

        return (
            <div className="calculator-container">
                <h1>Calculator</h1>

                {/* Input Section */}
                <div className="input-section">
                    {/* First Value Input */}
                    <div className="input-group">
                        <label htmlFor="firstValue"> First Value</label>
                        <input 
                            type="number"
                            id="firstValue"
                            name="firstValue"
                            value={firstValue}
                            onChange={this.handleInputChange}
                            placeholder="5"
                        />
                    </div>

                    {/* Second Value Input */}
                    <div className="input-group">
                        <label htmlFor="secondValue"> Second Value</label>
                        <input 
                            type="number"
                            id="secondValue"
                            name="secondValue"
                            value={secondValue}
                            onChange={this.handleInputChange}
                            placeholder="2"
                        />
                    </div>

                    {/* Output Display */}
                    <div className="input-group">
                        <label htmlFor="output"> Output</label>
                        <input 
                            type="text"
                            id="output"
                            name="output"
                            value={output}
                            readOnly
                            placeholder="Result will appear here"
                        />
                    </div>

                    {/* Error Display - shows validation or API errors */}
                    {error && (
                        <div className="error-message">
                            <span className="error-icon">⚠️</span>
                            <span className="error-text">{error}</span>
                        </div>
                    )}
                </div>

                {/* Calculator Buttons Section */}
                <div className="buttons-section">
                    {/* First Row: +, x, / */}
                    <div className="button-row">
                        <button 
                            className={`calc-button operation ${operation === '+' ? 'active' : ''}`}
                            onClick={() => this.handleOperationClick('+')}
                        >
                            +
                        </button>
                        <button 
                            className={`calc-button operation ${operation === '*' ? 'active' : ''}`}
                            onClick={() => this.handleOperationClick('*')}
                        >
                            x
                        </button>
                        <button 
                            className={`calc-button operation ${operation === '/' ? 'active' : ''}`}
                            onClick={() => this.handleOperationClick('/')}
                        >
                            ÷
                        </button>
                    </div>

                    {/* Second Row: -, +/-, % */}
                    <div className="button-row">
                        <button 
                            className={`calc-button operation ${operation === '-' ? 'active' : ''}`}
                            onClick={() => this.handleOperationClick('-')}
                        >
                            -
                        </button>
                        <button 
                            className={`calc-button operation ${operation === '^' ? 'active' : ''}`}
                            onClick={() => this.handleOperationClick('^')}
                        >
                            ^
                        </button>
                        <button 
                            className={`calc-button operation ${operation === '%' ? 'active' : ''}`}
                            onClick={() => this.handleOperationClick('%')}
                        >
                            %
                        </button>
                    </div>

                    {/* Third Row: C, ., = */}
                    <div className="button-row">
                        <button
                            className="calc-button clear"
                            onClick={this.handleClear}
                        >
                            C
                        </button>
                        <button
                            className="calc-button equals equals-wide"
                            onClick={this.handleEquals}
                            disabled={loading} // disable button while loading
                        >
                            {loading ? 'Calculating...' : '='} {/* show loading text */}
                        </button>
                    </div>
                </div>
            </div>
        );
    }
}
export default Calculator;