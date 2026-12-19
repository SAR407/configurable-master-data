
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MasterDataField {
    key: string;
    label: string;
    type: 'text' | 'number' | 'dropdown' | 'color' | 'date' | 'boolean';
    required: boolean;
    options: string[];
    displayOrder: number;
}
export interface AppUser {
  _id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'PROJECT_MANAGER' | 'USER';
  isActive: boolean;
}

export interface MasterDataCollection {
    _id: string;
    name: string;
    description?: string;
    fields: MasterDataField[];
    allowedUsers?: string[];
    allowedRoles?: string[];
    createdAt?: string;
    updatedAt?: string;
}

export interface MasterDataRecord {
    _id: string;
    definitionId: string;
    values: Record<string, any>;
    createdAt?: string;
    updatedAt?: string;
}

export interface CollectionsResponse {
    count: number;
    data: MasterDataCollection[];
}

export interface RecordsResponse {
    collection: string;
    count: number;
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    data: MasterDataRecord[];
}
export interface Configuration {
  _id: string;
  type: 'STATUS' | 'PRIORITY';
  name: string;
  color: string;
  displayOrder: number;
  isActive: boolean;
}
@Injectable({ providedIn: 'root' })
export class MasterData {
    private readonly apiUrl = 'http://localhost:3000/api/collections';

    constructor(private http: HttpClient) {}

    private getHeaders(): HttpHeaders {
        return new HttpHeaders({
            Authorization: `Bearer ${sessionStorage.getItem('token')}`
        });
    }

    getCollections(): Observable<CollectionsResponse> {
        return this.http.get<CollectionsResponse>(
            this.apiUrl, { headers: this.getHeaders() }
        );
    }
getUsers(): Observable<{ count: number; users: AppUser[] }> {
  return this.http.get<{ count: number; users: AppUser[] }>(
    'http://localhost:3000/api/users',
    { headers: this.getHeaders() }
  );
}
    getCollectionById(id: string): Observable<{ data: MasterDataCollection }> {
        return this.http.get<{ data: MasterDataCollection }>(
            `${this.apiUrl}/${id}`, { headers: this.getHeaders() }
        );
    }
private readonly configurationUrl =
  'http://localhost:3000/api/configurations';

getConfigurations(type?: 'STATUS' | 'PRIORITY') {
    let params = new HttpParams();

    if (type) {
        params = params.set('type', type);
    }

    return this.http.get<{ count: number; data: Configuration[] }>(
        this.configurationUrl,
        {
            headers: this.getHeaders().set('Cache-Control', 'no-cache'),
            params
        }
    );
}


createConfiguration(data: {
  type: 'STATUS' | 'PRIORITY';
  name: string;
  color: string;
  displayOrder: number;
}) {
  return this.http.post(
    this.configurationUrl,
    data,
    { headers: this.getHeaders() }
  );
}

updateConfiguration(
  id: string,
  data: Partial<Configuration>
) {
  return this.http.put(
    `${this.configurationUrl}/${id}`,
    data,
    { headers: this.getHeaders() }
  );
}

toggleConfigurationStatus(id: string, isActive: boolean) {
  return this.http.patch(
    `${this.configurationUrl}/${id}/active`,
    { isActive },
    { headers: this.getHeaders() }
  );
}
    createCollection(data: {
        name: string;
        description: string;
        fields: MasterDataField[];
    }): Observable<any> {
        return this.http.post(this.apiUrl, data, {
            headers: this.getHeaders()
        });
    }

    updateCollection(id: string, data: {
        name: string;
        description: string;
        fields: MasterDataField[];
    }): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}`, data, {
            headers: this.getHeaders()
        });
    }

    updateCollectionAccess(id: string, data: {
        allowedUsers: string[];
        allowedRoles: string[];
    }): Observable<any> {
        return this.http.patch(`${this.apiUrl}/${id}/access`, data, {
            headers: this.getHeaders()
        });
    }

    deleteCollection(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`, {
            headers: this.getHeaders()
        });
    }

    getRecords(id: string, page = 1, limit = 10): Observable<RecordsResponse> {
        const params = new HttpParams()
            .set('page', page)
            .set('limit', limit);

        return this.http.get<RecordsResponse>(
            `${this.apiUrl}/${id}/records`,
            { headers: this.getHeaders(), params }
        );
    }

    createRecord(id: string, values: Record<string, any>): Observable<any> {
        return this.http.post(
            `${this.apiUrl}/${id}/records`, { values },
            { headers: this.getHeaders() }
        );
    }

    updateRecord(id: string, recordId: string, values: Record<string, any>): Observable<any> {
        return this.http.put(
            `${this.apiUrl}/${id}/records/${recordId}`, { values },
            { headers: this.getHeaders() }
        );
    }

    deleteRecord(id: string, recordId: string): Observable<any> {
        return this.http.delete(
            `${this.apiUrl}/${id}/records/${recordId}`,
            { headers: this.getHeaders() }
        );
    }
}
