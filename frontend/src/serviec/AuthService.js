import axios from 'axios'
const API_URL = 'http://localhost:8080';
// regester
const register = (user) =>{
    return axios.post(`${API_URL}/api/register`,{
        username : user.username,
        password : user.password,
        email    : user.email,
        role     : user.role

    });
};
//login
const login = (email, password) => {
    return axios.post(`${API_URL}/api/login`, {
        email: email,
        password: password
    }).then(response => {

        if (response.data) {
            const { token, user } = response.data;
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));
        }

        return response.data;
    });
};
// logout
const logout = () =>{
    localStorage.removeItem("user");
};
const AuthServiec = {
    register,
    login,
    logout
};
export default AuthServiec;