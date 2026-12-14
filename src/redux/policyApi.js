import { createApi } from "@reduxjs/toolkit/query/react";
import { api } from "./baseApi";

export const policyApi = createApi({
  reducerPath: "policyApi",
  baseQuery: async (request) => {
    try {
      const { data } = await api.get(request.url, { params: request.params });
      if (data.status !== true || !Array.isArray(data.data)) {
        return { error: { message: "Invalid policy response" } };
      }
      return { data: data.data };
    } catch (error) {
      return { error: { message: error.message } };
    }
  },
  endpoints: (build) => ({
    getPolicyCategories: build.query({ query: () => ({ url: "/policy_categories" }) }),
    getCategoryPolicies: build.query({
      query: (id) => ({ url: "/policies", params: { policy_category_id: id } }),
    }),
  }),
});

export const { useGetPolicyCategoriesQuery, useGetCategoryPoliciesQuery } = policyApi;
