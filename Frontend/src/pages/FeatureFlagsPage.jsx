// FeatureFlagsPage.jsx: list of feature flags with toggle switches for the current company. Written by Dhubail Akmed.

import { useEffect, useState } from "react";
import styled from "styled-components";
import Card from "../components/Card";
import AccessDeniedPage from "./AccessDeniedPage";
import { apiGet, apiPut } from "../services/api";
import { useAuth } from "../context/AuthProvider";

const LABELS = {
  reports: "Reports",
  dataExport: "Data export",
  apiAccess: "API access",
};

const Wrapper = styled.main`
  max-width: 640px;
  margin: 0 auto;
  padding: 16px;
`;

const Title = styled.h1`
  margin: 0 0 4px;
  font-size: 1.5rem;
  color: var(--primary-color);
`;

const Hint = styled.p`
  margin: 0 0 16px;
  line-height: 1.5;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);

  &:last-child {
    border-bottom: none;
  }
`;

const Name = styled.span`
  font-weight: 600;
`;

const Switch = styled.button`
  position: relative;
  width: 48px;
  height: 26px;
  border: none;
  border-radius: 13px;
  background: ${(p) => (p.$on ? "var(--primary-color)" : "#9ca3af")};
  cursor: ${(p) => (p.disabled ? "not-allowed" : "pointer")};
  opacity: ${(p) => (p.disabled ? 0.6 : 1)};
  transition: background 0.2s;

  &::after {
    content: "";
    position: absolute;
    top: 3px;
    left: ${(p) => (p.$on ? "25px" : "3px")};
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #ffffff;
    transition: left 0.2s;
  }
`;

const Message = styled.p`
  margin: 12px 0 0;
  color: ${(p) => (p.$error ? "#b91c1c" : "inherit")};
`;

function isForbidden(err) {
  return Boolean(err) && (err.status === 403 || /403|denied/i.test(err.message || ""));
}

export default function FeatureFlagsPage() {
  const { can } = useAuth();
  const canManage = can("roles:manage");

  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [denied, setDenied] = useState(false);
  const [savingKey, setSavingKey] = useState("");

  // load the flags of this company once
  useEffect(() => {
    let active = true;
    apiGet("/api/features")
      .then((data) => {
        if (active) setFlags(data);
      })
      .catch((err) => {
        if (!active) return;
        if (isForbidden(err)) setDenied(true);
        else setError("Could not load the feature flags.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // switch one flag on or off (needs roles:manage)
  async function toggle(flag) {
    if (!canManage) return;
    setSavingKey(flag.key);
    setError("");
    try {
      const updated = await apiPut(`/api/features/${flag.key}`, { enabled: !flag.enabled });
      setFlags((list) => list.map((f) => (f.key === updated.key ? updated : f)));
    } catch (err) {
      if (isForbidden(err)) setDenied(true);
      else setError("Could not save the change. Try again.");
    } finally {
      setSavingKey("");
    }
  }

  if (denied) {
    return <AccessDeniedPage message="You do not have permission to manage feature flags." />;
  }

  return (
    <Wrapper>
      <Card>
        <Title>Feature flags</Title>
        <Hint>
          {canManage
            ? "Switch features on or off for your company."
            : "You can see the feature flags, but only a user who can manage roles may change them."}
        </Hint>

        {loading && <Message>Loading...</Message>}
        {!loading && flags.length === 0 && !error && <Message>No feature flags found.</Message>}

        {flags.map((flag) => (
          <Row key={flag.key}>
            <Name>{LABELS[flag.key] || flag.key}</Name>
            <Switch
              type="button"
              role="switch"
              aria-checked={flag.enabled}
              aria-label={`${LABELS[flag.key] || flag.key} is ${flag.enabled ? "on" : "off"}`}
              $on={flag.enabled}
              disabled={!canManage || savingKey === flag.key}
              onClick={() => toggle(flag)}
            />
          </Row>
        ))}

        {error && <Message $error>{error}</Message>}
      </Card>
    </Wrapper>
  );
}