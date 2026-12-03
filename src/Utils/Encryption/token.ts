import { JwtService, JwtSignOptions, JwtVerifyOptions } from '@nestjs/jwt';

const jwtService = new JwtService();

export const generateToken = ({
  payload,
  secret = String(process.env.ACCESS_TOKEN_SIGNATURE),
  options = { expiresIn: Number(process.env.ACCESS_TOKEN_TIME_OUT) },
}: {
  payload: object;
  secret?: string;
  options?: JwtSignOptions;
}) => {
  return jwtService.sign({ payload, secret, options });
};

export const verifyToken = (token: string, options?: JwtVerifyOptions) => {
  return jwtService.verify(token, options);
};