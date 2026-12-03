import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import chalk from 'chalk';
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const { url, method } = req;

    const startTime = Date.now();

    res.on('finish', () => {
      const endTime = Date.now();
      const responseTime = endTime - startTime;

      console.log(
        `${chalk.blue(`[${method}]`)}  ${chalk.yellow(url)}  -  ${chalk.green(res.statusCode)} ${chalk.magenta(responseTime + 'ms')}`,
      );
    });

    next();
  }
}

export function logger(req: Request, res: Response, next: NextFunction) {
  const { url, method } = req;
  const startTime = Date.now();
  res.on('finish', () => {
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    console.log(
      `${chalk.blue(`[${method}]`)}  ${chalk.yellow(url)}  -  ${chalk.green(res.statusCode)} ${chalk.magenta(responseTime + 'ms')}`,
    );
  });

  next()
}
