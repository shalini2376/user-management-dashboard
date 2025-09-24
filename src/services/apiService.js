import { API_BASE } from './config';

const handleResponse = async (response) => {
    const contentType = response.headers.get('content-type') || '';
    let data = null;
    if(contentType.includes('application/json')){
        data = await response.json();
    } else {
        data = await response.text();
    }

    if(!response.ok){
        return {ok: false, status: response.status, error: data || response.statusText};
    }

    return {ok: true, status: response.status, data};
}

function tarnsformUser(rawData){
    if(!rawData){
        return null
    }
    const {id, name, email, company} = rawData;

    const nameParts = (name || '').trim().split(/\s+/);
    const firstName = nameParts.shift() || '';
    const lastName = nameParts.join(' ') || '';
    
    return {
        id, 
        firstName,
        lastName,
        email: email || '',
        department: company?.name || ''
    };
}

// GET / Users
export async function getUsers(){
    try{
        const res = await fetch(`${API_BASE}/users`);
        const result = await handleResponse(res)
        if (!result.ok) return result;

        const users = Array.isArray(result.data) ? result.data.map(tarnsformUser) : [];
        return {ok: true, data: users};
    } catch (error) {
        return {ok: false, error: error?.message || String(error)};
    }
}

// GET /Users/:id
export async function getUser(id){                  
    if (id === null){
        return {ok: false, error: 'Missing id'};
    }
    try{
        const res = await fetch(`${API_BASE}/users/${id}`);
        const result = await handleResponse(res)
        if(!result.ok) return result;
        return {ok: true, data: tarnsformUser(result.data)};
    } catch(err) {
        return {ok: false, error: err?.message || String(err) }
    }
}

// POST /users
// payload expected: { firstName, lastName, email, phone, department }
export async function addUser(payload){
    const body = {
        name: `${payload.firstName || ''} ${payload.lastName || ''}`.trim(),
        email: payload.email || '',
        company: {name: payload.department || ''}
    }
    try{
        const res = await fetch(`${API_BASE}/users`, {
            method: 'POST',
            headers: {'Content-Type': 'Application/json'},
            body: JSON.stringify(body)
        });
        const result = await handleResponse(res);
        if (!result.ok) return result;
        return {ok: true, data: tarnsformUser(result.data)};
    } catch (err) {
        return {ok: false, error: err?.message || String(err)};
    }
}

// PUT /users/:id
// payload expected: { firstName, lastName, email, phone, department }
export async function updateUser(id, payload){
    if(id == null) return {ok: false, error: "Missing id"};

    const body = {
        name: `${payload.firstName || ''} ${payload.lastName || ''}`.trim(),
        email: payload.email || '',
        company: { name: payload.department || '' }
    };
    try{
        const res = await fetch(`${API_BASE}/users/${id}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(body)
        });

        const result = await handleResponse(res);
        if(!result.ok) return result ;

        return {ok: true, data: tarnsformUser(result.data)};
    } catch (err) {
        return {ok: false, error: err?.message || String(err)}
    }
}

// DELETE /users/:id
export async function deleteUser(id) {
    if (id == null) return { ok: false, error: 'Missing id' };
    try {
        const res = await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE' });
        if (res.ok) return { ok: true, data: null };
        const result = await handleResponse(res);
        return result;
    } catch (error) {
        return { ok: false, error: error?.message || String(error) };
    }
}