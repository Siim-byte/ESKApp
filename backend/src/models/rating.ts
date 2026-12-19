import { DataTypes, Model, UUIDV4 } from "sequelize";
import type { InferAttributes, InferCreationAttributes, CreationOptional, Sequelize } from "sequelize";

export class Rating extends Model<InferAttributes<Rating>, InferCreationAttributes<Rating>> {
  declare userID: number;
  declare skateparkID: string;
  declare rating: number;

  declare ratingID: CreationOptional<string>;

  declare Created_at: CreationOptional<Date>;
  declare Updated_at: CreationOptional<Date>;
}

export default function initRatingModel(sequelize: Sequelize) {
  Rating.init(
        {
            ratingID: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
                field: "RatingID",
            },
            userID: {
                type: DataTypes.INTEGER,
                allowNull: false,
                field: "UserID",
            },
            skateparkID: {
                type: DataTypes.UUID,
                allowNull: false,
                field: "SkateparkID",
            },
            rating: {
                type: DataTypes.INTEGER,
                allowNull: false,
                field: "Rating",
                validate: { isInt: true, min: 1, max: 5 },
            },
            Created_at: {
                type: DataTypes.DATE,
                field: "Created_at",
            },
            Updated_at: {
                type: DataTypes.DATE,
                field: "Updated_at",
            },
        },
             {
                sequelize,
                modelName: "Rating",
                tableName: "Ratings",
                timestamps: true,
                createdAt: "Created_at",
                updatedAt: "Updated_at",
                indexes: [
                    { name: "uq_ratings_user_skatepark", unique: true, fields: ["UserID", "SkateparkID"] },
             ],
            }
    );  

    return Rating;
    
}