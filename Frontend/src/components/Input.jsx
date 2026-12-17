
import styled from "styled-components";

const InputWrapper = styled.div`
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 6px;
`;

const InputLabel = styled.label`
    color: var(--text-color, #e2e8f0);
    font-size: 12px;
    font-weight: 600;
`;

const StyledInput = styled.input`
    width: 100%;
    box-sizing: border-box;
    padding: 10px 12px;

    background: var(--surface-color, #0f1723);
    color: var(--text-color, #e2e8f0);

    border: 1px solid var(--border-color, #293548);
    border-radius: 4px;

    font-size: 13px;
    font-family: inherit;

    outline: none;
    transition: border-color 0.2s ease;

    &::placeholder {
        color: #8793a5;
    }

    &:focus {
        border-color: var(--primary-color, #16a34a);
    }

    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    &[aria-invalid="true"] {
        border-color: var(--error-color, #ef4444);
    }
`;

const ErrorText = styled.p`
    color: var(--error-color, #ef4444);
    font-size: 11px;
    margin: 0;
`;

function Input({ label, error, id, ...props }) {
    return (
        <InputWrapper>
            {label && (
                <InputLabel htmlFor={id}>
                    {label}
                </InputLabel>
            )}

            <StyledInput
                id={id}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                {...props}
            />

            {error && (
                <ErrorText id={`${id}-error`}>
                    {error}
                </ErrorText>
            )}
        </InputWrapper>
    );
}

export { Input };
export default Input;
