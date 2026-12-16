import React from "react";

function Button({ text, type = "submit" }) {
    return (
        <button type={type} className="custom-button">
            {text}
        </button>
    );
}

export default Button;