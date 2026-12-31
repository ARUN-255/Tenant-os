// AccessDeniedPage.jsx: screen shown when a user does not have permission (403). Written by Dhubail Akmed.

import styled from "styled-components";
import Card from "../components/Card";

const Wrapper = styled.main`
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
`;

const Lock = styled.div`
  font-size: 2.5rem;
  margin-bottom: 8px;
`;

const Title = styled.h1`
  margin: 0 0 8px;
  font-size: 1.5rem;
  color: var(--primary-color);
`;

const Text = styled.p`
  margin: 0 0 12px;
  line-height: 1.5;
`;

const BackLink = styled.a`
  color: var(--primary-color);
  font-weight: 600;
`;

export default function AccessDeniedPage({ message = "You do not have permission to do this." }) {
  return (
    <Wrapper>
      <Card>
        <Lock aria-hidden="true">🔒</Lock>
        <Title>Access denied</Title>
        <Text>{message}</Text>
        <BackLink href="/">Back to the start page</BackLink>
      </Card>
    </Wrapper>
  );
}