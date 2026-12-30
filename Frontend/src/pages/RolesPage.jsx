
import { useEffect, useState } from "react";
import styled from "styled-components";

import DataTable from "../components/DataTable";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";

import { apiGet, apiPost, apiPut } from "../services/api";

const Page = styled.div`
    padding: 24px;
    display: grid;
    gap: 20px;
`;

const PermissionList = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 12px;
    margin: 16px 0;
`;

const permissions = [
    "data:view",
    "data:edit",
    "users:invite",
    "billing:manage",
    "roles:manage"
];

const RolesPage = () => {
    const [roles, setRoles] = useState([]);
    const [name, setName] = useState("");
    const [selected, setSelected] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const loadRoles = async () => {
        try {
            const response = await apiGet("/roles");
            setRoles(response);
        } catch (err) {
            setError(
                err.response?.status === 403
                    ? "You do not have permission to manage roles."
                    : "Unable to load roles."
            );
        }
    };

    useEffect(() => {
        loadRoles();
    }, []);

    const togglePermission = (permission) => {
        setSelected(current =>
            current.includes(permission)
                ? current.filter(p => p !== permission)
                : [...current, permission]
        );
    };

    const resetForm = () => {
        setName("");
        setSelected([]);
        setEditingId(null);
    };

    const saveRole = async (event) => {
        event.preventDefault();
        setMessage("");
        setError("");

        try {
            if (editingId) {
                await apiPut(`/roles/${editingId}`, {
                    name,
                    permissions: selected
                });
            } else {
                await apiPost("/roles", {
                    name,
                    permissions: selected
                });
            }

            setMessage("Role saved successfully.");
            resetForm();
            await loadRoles();
        } catch (err) {
            setError(
                err.response?.status === 403
                    ? "Access denied."
                    : err.response?.data?.error || "Unable to save role."
            );
        }
    };

    const startEdit = (role) => {
        if (role.isSystem) return;

        setEditingId(role._id);
        setName(role.name);
        setSelected(role.permissions);
    };

    const columns = [
        { key: "name", label: "Role name" },
        {
            key: "isSystem",
            label: "Type",
            render: role => role.isSystem ? "Default" : "Custom"
        },
        {
            key: "permissions",
            label: "Permissions",
            render: role => role.permissions.join(", ")
        },
        {
            key: "actions",
            label: "Actions",
            render: role => role.isSystem
                ? "Not editable"
                : (
                    <button onClick={() => startEdit(role)}>
                        Edit
                    </button>
                )
        }
    ];

    return (
        <Page>
            <h1>Role Management</h1>

            {error && <p role="alert">{error}</p>}
            {message && <p>{message}</p>}

            <Card>
                <h2>{editingId ? "Edit role" : "Create custom role"}</h2>

                <form onSubmit={saveRole}>
                    <Input
                        value={name}
                        onChange={event => setName(event.target.value)}
                        placeholder="Role name"
                        required
                    />

                    <PermissionList>
                        {permissions.map(permission => (
                            <label key={permission}>
                                <input
                                    type="checkbox"
                                    checked={selected.includes(permission)}
                                    onChange={() => togglePermission(permission)}
                                />
                                {permission}
                            </label>
                        ))}
                    </PermissionList>

                    <Button type="submit">
                        {editingId ? "Update role" : "Create role"}
                    </Button>

                    {editingId && (
                        <Button type="button" onClick={resetForm}>
                            Cancel
                        </Button>
                    )}
                </form>
            </Card>

            <Card>
                <h2>Available roles</h2>
                <DataTable
                    columns={columns}
                    rows={roles}
                    pageSize={5}
                    emptyMessage="No roles available"
                />
            </Card>
        </Page>
    );
};

export default RolesPage;
