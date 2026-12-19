import "dotenv/config";
import { Sequelize, DataTypes } from 'sequelize';

import initSkateparkModel from "./models/skatepark.ts";
import initUserModel from "./models/User.ts";
import initUserFavoriteModel from './models/favorite.ts';
import initCommentModel from "./models/comment.ts";
import initRatingModel from "./models/rating.ts";

const sequelize = new Sequelize(
    process.env.DB_NAME!,
    process.env.DB_USERNAME!,
    process.env.DB_PASSWORD!,
    {
        host: process.env.DB_HOSTNAME!,
        port: Number(process.env.DB_PORT) || 3306,
        dialect: "mariadb",
        dialectOptions: {
            connectTimeout: 60000, 
            // sql ssl not enabled
            // ssl: {
            //     rejectUnauthorized: false 
            // }
            
        },
        logging: process.env.DB_LOGGING === "false" ? false :
        console.log,
    }
);

const connect = async (): Promise<void> => {
    try {
        await sequelize.authenticate();
        console.log("Connection established.");
    } catch (error) {
        console.error("db connection error", error);
    }
};

const _Skatepark = initSkateparkModel(sequelize);
const _User = initUserModel(sequelize);
const _Comment = initCommentModel(sequelize);
_Comment.belongsTo(_User, { foreignKey: "userID", as: "author", constraints: false });
const _Rating = initRatingModel(sequelize);
_Rating.belongsTo(_User, { foreignKey: "userID", as: "author", onDelete: "CASCADE" });
_User.hasMany(_Rating, { foreignKey: "userID", as: "ratings", onDelete: "CASCADE" });
_Rating.belongsTo(_Skatepark, { foreignKey: "skateparkID", as: "skatepark", onDelete: "CASCADE" });
_Skatepark.hasMany(_Rating, { foreignKey: "skateparkID", as: "ratings", onDelete: "CASCADE" });
const _UserFavorite = initUserFavoriteModel(sequelize, DataTypes); 

const db: any = {
    Sequelize, 
    sequelize,
    skateparks: _Skatepark,
    users: _User,
    comments: _Comment,
    userFavorites: _UserFavorite,
    ratings: _Rating
};

const sync = async(): Promise<void> => {
    try {
        await connect();
        
        // Sunnime mõlemad põhimudelid ükshaaval enne globaalset sünkroniseerimist käima
        await _Skatepark.sync();
        await _User.sync();
        
        await sequelize.sync();
        console.log("Andmebaasi täielik sünkroniseerimine õnnestus (DB is synced)");
    } catch (err) {
        console.error("Viga sünkroniseerimisel:", err);
    }
};

export { db, sync, connect };
