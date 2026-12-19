
import styled from "styled-components";

const StyledCard = styled.div`
  width: 100%;
  box-sizing: border-box;

  padding: 24px;

  background-color: var(--card-bg, #151e2b);
  color: var(--text-primary, #e5e7eb);

  border: 1px solid var(--border-color, #293647);
  border-radius: 8px;

  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);

  transition: border-color 0.2s ease;

  &:hover {
    border-color: var(--primary-color, #16a34a);
  }
`;

function Card({ children, ...props }) {
  return (
    <StyledCard {...props}>
      {children}
    </StyledCard>
  );
}

export default Card;
