
import 'dotenv/config';

import mysql from 'mysql2/promise';

const mysqlDatabase = mysql.createPool({
  uri: process.env.MYSQL_URL ?? '',
  dateStrings: ['DATE'],
  allowPublicKeyRetrieval: true,
});

export default mysqlDatabase;
 
