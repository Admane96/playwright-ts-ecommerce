import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { type User } from '../data/user.factory';

/**
 * Typed client for the public automationexercise.com REST API.
 *
 * Note: this API always answers with HTTP 200 and puts the business status
 * in a "responseCode" field of the JSON body (served as text/html).
 * The client hides that quirk so tests can assert on clean objects.
 */

export interface ApiResult<T = Record<string, unknown>> {
  httpStatus: number;
  responseCode: number;
  body: T & { responseCode: number; message?: string };
}

export interface Product {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: { usertype: { usertype: string }; category: string };
}

export class AutomationExerciseApi {
  constructor(private readonly request: APIRequestContext) {}

  private async parse<T>(response: APIResponse): Promise<ApiResult<T>> {
    const text = await response.text();
    let body: ApiResult<T>['body'];
    try {
      body = JSON.parse(text);
    } catch {
      throw new Error(`Response is not valid JSON (HTTP ${response.status()}): ${text.slice(0, 200)}`);
    }
    return { httpStatus: response.status(), responseCode: body.responseCode, body };
  }

  async getProducts() {
    return this.parse<{ products: Product[] }>(await this.request.get('/api/productsList'));
  }

  async postToProductsList() {
    return this.parse(await this.request.post('/api/productsList'));
  }

  async getBrands() {
    return this.parse<{ brands: { id: number; brand: string }[] }>(await this.request.get('/api/brandsList'));
  }

  async searchProduct(term?: string) {
    const form: Record<string, string> = term === undefined ? {} : { search_product: term };
    return this.parse<{ products: Product[] }>(await this.request.post('/api/searchProduct', { form }));
  }

  async verifyLogin(email?: string, password?: string) {
    const form: Record<string, string> = {};
    if (email !== undefined) form.email = email;
    if (password !== undefined) form.password = password;
    return this.parse(await this.request.post('/api/verifyLogin', { form }));
  }

  async createAccount(user: User) {
    return this.parse(
      await this.request.post('/api/createAccount', {
        form: {
          name: user.name,
          email: user.email,
          password: user.password,
          title: user.title,
          birth_date: user.birthDay,
          birth_month: user.birthMonth,
          birth_year: user.birthYear,
          firstname: user.firstName,
          lastname: user.lastName,
          company: user.company,
          address1: user.address1,
          address2: user.address2,
          country: user.country,
          zipcode: user.zipcode,
          state: user.state,
          city: user.city,
          mobile_number: user.mobileNumber,
        },
      }),
    );
  }

  async getUserByEmail(email: string) {
    return this.parse<{ user: { id: number; name: string; email: string; first_name: string; last_name: string; city: string } }>(
      await this.request.get('/api/getUserDetailByEmail', { params: { email } }),
    );
  }

  async updateAccount(user: User) {
    return this.parse(
      await this.request.put('/api/updateAccount', {
        form: {
          name: user.name,
          email: user.email,
          password: user.password,
          title: user.title,
          birth_date: user.birthDay,
          birth_month: user.birthMonth,
          birth_year: user.birthYear,
          firstname: user.firstName,
          lastname: user.lastName,
          company: user.company,
          address1: user.address1,
          address2: user.address2,
          country: user.country,
          zipcode: user.zipcode,
          state: user.state,
          city: user.city,
          mobile_number: user.mobileNumber,
        },
      }),
    );
  }

  async deleteAccount(email: string, password: string) {
    return this.parse(await this.request.delete('/api/deleteAccount', { form: { email, password } }));
  }
}
