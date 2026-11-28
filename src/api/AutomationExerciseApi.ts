import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { type User } from '../data/user.factory';

/**
 * Typed client for the public automationexercise.com REST API.
 *
 * Note: this API always answers with HTTP 200 and puts the business status
 * in a "responseCode" field of the JSON body (served as text/html).
 * The client hides that quirk so tests can assert on clean objects.
 */

/**
 * Thrown when the test environment itself is unavailable (bot protection, rate limiting):
 * this is NOT a product defect, and tests react by being skipped with an explicit reason.
 */
export class EnvironmentUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EnvironmentUnavailableError';
  }
}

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

  /**
   * Sends a request and parses the JSON body.
   * The site sits behind a bot-protection layer that sometimes answers with an HTML
   * challenge page instead of the API response (an environment issue, not a product bug).
   * In that case the request is retried with a growing delay before failing with a clear message.
   */
  private async send<T>(call: () => Promise<APIResponse>, attempts = 4): Promise<ApiResult<T>> {
    let lastText = '';
    let lastStatus = 0;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      const response = await call();
      lastStatus = response.status();
      lastText = await response.text();
      try {
        const body = JSON.parse(lastText) as ApiResult<T>['body'];
        return { httpStatus: lastStatus, responseCode: body.responseCode, body };
      } catch {
        if (attempt < attempts) await new Promise((r) => setTimeout(r, attempt * 3_000));
      }
    }
    const looksLikeChallenge = lastText.trimStart().startsWith('<');
    if (looksLikeChallenge) {
      throw new EnvironmentUnavailableError(
        `ENVIRONMENT: the site returned an HTML page instead of JSON after ${attempts} attempts (HTTP ${lastStatus}). ` +
          'This is usually bot protection or rate limiting on the test environment, not an API defect.',
      );
    }
    throw new Error(`Response is not valid JSON (HTTP ${lastStatus}): ${lastText.slice(0, 200)}`);
  }

  async getProducts() {
    return this.send<{ products: Product[] }>(() => this.request.get('/api/productsList'));
  }

  async postToProductsList() {
    return this.send(() => this.request.post('/api/productsList'));
  }

  async getBrands() {
    return this.send<{ brands: { id: number; brand: string }[] }>(() => this.request.get('/api/brandsList'));
  }

  async searchProduct(term?: string) {
    const form: Record<string, string> = term === undefined ? {} : { search_product: term };
    return this.send<{ products: Product[] }>(() => this.request.post('/api/searchProduct', { form }));
  }

  async verifyLogin(email?: string, password?: string) {
    const form: Record<string, string> = {};
    if (email !== undefined) form.email = email;
    if (password !== undefined) form.password = password;
    return this.send(() => this.request.post('/api/verifyLogin', { form }));
  }

  async createAccount(user: User) {
    return this.send(() => this.request.post('/api/createAccount', {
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
    return this.send<{ user: { id: number; name: string; email: string; first_name: string; last_name: string; city: string } }>(() => this.request.get('/api/getUserDetailByEmail', { params: { email } }),
    );
  }

  async updateAccount(user: User) {
    return this.send(() => this.request.put('/api/updateAccount', {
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
    return this.send(() => this.request.delete('/api/deleteAccount', { form: { email, password } }));
  }
}
