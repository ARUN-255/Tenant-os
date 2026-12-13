// tenantApi.js: Fetches tenant branding and configuration from the backend. Written by Arun
import {apiGet} from './api';
export function fetchTenantConfig(){
    return apiGet('/tenant/config');
}