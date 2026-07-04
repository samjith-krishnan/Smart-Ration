import api from "./axiosInstance";

/* AUTH */
export const LoginApi = (data) => api.post("/login/", data);

export const SendOtp = (data) => api.post("/send-email-otp/", data);

export const VarifyOtp = (data) => api.post("/verify-otp/", data);

export const ChangePassword = (data) => api.post("/reset-password/", data);



/* PRODUCTS */
export const GetProduct = () => api.get("/product");

export const AddProduct = (data) => api.post("/product", data);

export const EditProduct = (data, id) => api.put(`/product/${id}/`, data);

export const DeleteProduct = (id) => api.delete(`/product/${id}/`);

export const StockProductUpdate = (data, id) =>
  api.put(`/product/${id}/stock/update`, data);

export const GetAuassignedProduct = () => api.get("/product/unassigned");



/* HARDWARE */
export const GetHardware = () => api.get("/hardware");

export const AddHardwareApi = (data) => api.post("/hardware", data);

export const EditHardware = (data, id) => api.put(`/hardware/${id}/`, data);

export const DeleteHardware = (id) => api.delete(`/hardware/${id}/`);



/* CATEGORY */
export const GetCategory = () => api.get("/category");

export const AddCategory = (data) => api.post("/category", data);

export const DeleteCategory = (id) => api.delete(`/category/${id}/`);

export const AddCategoryProducts = (id, data) =>
  api.post(`/category/${id}/product/add`, data);

export const EditCategoryProducts = (id, data) =>
  api.put(`/category/product/${id}/update`, data);

export const DeleteCategoryProducts = (id) =>
  api.delete(`category/${id}/product/add`);




/* USERS */
export const AddUser = (data) => api.post("/user", data);

export const GetUser = () => api.get("/user");

export const EditUser = (data, id) => api.put(`/user/${id}/`, data);

export const DeleteUser = (id) => api.delete(`/user/${id}/`);

export const GetUserLogged = () => api.get("/user/logged");

export const GetUserQuota = () => api.get("/user/monthly/quota");

export const GetUserNotinCard = () => api.get("/user/notassigned");



/* RATION CARD */
export const AddRationCard = (data) => api.post("/ration/card/add", data);

export const GetCards = () => api.get("/cards/view");

export const EditCard = (id, data) =>
  api.put(`/ration/card/${id}/update`, data);

export const DeleteCard = (id) =>
  api.delete(`/ration/card/${id}/update`);

export const AddAccount = (data, id) =>
  api.put(`/ration/card/${id}/update`, data);



/* HISTORY */
export const GetHistory = () => api.get("/history");



/* DASHBOARD */
export const GetDashBoard = () => api.get("/dashboard");