import { Response } from '../../../types/index.js';
import {
  IZipCodeProvider,
  ZipcodeResponse,
} from '../zipcode-provider.interface.js';
import { IHttpRequest } from '../../http-request/index.js';

type GetFullAddressResponse = {
  cep: string;
  logradouro: string;
  complemento: string;
  unidade: string;
  bairro: string;
  localidade: string;
  uf?: string;
  estado?: string;
  regiao: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
  erro?: boolean;
};

export class Viacep implements IZipCodeProvider {
  constructor(private readonly http: IHttpRequest) {}

  public async getFullAddress(
    zipcode: string,
  ): Promise<Response<ZipcodeResponse>> {
    const fullAddress = await this.http.get<undefined, GetFullAddressResponse>({
      endpoint: `https://viacep.com.br/ws/${zipcode}/json/`,
    });

    if (fullAddress.isFail) {
      return {
        isFail: true,
        error: fullAddress.error,
      };
    }

    const response = fullAddress.success?.value as GetFullAddressResponse;
    if (response.erro || !response.localidade) {
      return {
        isFail: true,
        error: { message: 'CEP não encontrado no ViaCEP.' },
      };
    }

    return {
      isFail: false,
      success: {
        value: {
          city: response.localidade,
          service: 'viacep',
          state: response.uf || response.estado || '',
          street: response.logradouro,
          zipcode: response.cep,
        },
      },
    };
  }
}
