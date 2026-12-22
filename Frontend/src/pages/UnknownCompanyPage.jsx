// UnknownCompanyPage.jsx: screen shown when the company address is not found. Written by Dhubail Akmed.

import styled from "styled-components";
import Card from "../components/Card";

const Wrapper = styled.main`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
`;

const Title = styled.h1`
  margin: 0 0 8px;
  font-size: 1.5rem;
  color: var(--primary-color);
`;

const Text = styled.p`
  margin: 0 0 8px;
  line-height: 1.5;
`;

export default function UnknownCompanyPage({ message = "We could not find this company." }) {
  return (
    <Wrapper>
      <Card>
        <Title>Company not found</Title>
        <Text>{message}</Text>
        <Text>Check the web address and try again, for example company-a.localhost.</Text>
      </Card>
    </Wrapper>
  );
}