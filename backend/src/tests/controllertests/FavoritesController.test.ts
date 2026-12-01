import { describe, it, expect, vi, test, beforeEach } from "vitest";
import type { Request, Response } from "express";
import { v7 as uuidv7 } from "uuid";

const mocks = vi.hoisted(() => ({
    findAll: vi.fn(),
    findByPk: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    destroy: vi.fn(),
    getBaseURL: vi.fn(),
}))

vi.mock("../../db.ts", () => ({
    db: {
        userFavorites: {
            findAll: mocks.findAll,
            findByPk: mocks.findByPk,
            create: mocks.create,
            update: mocks.update,
            destroy: mocks.destroy,
        }
    }
}))

vi.mock("../../Utilities.ts", () => ({
    default: {
        getBaseURL: mocks.getBaseURL,
    }
}))

import UserFavoritesController from "../../controllers/UserFavoritesController.ts";

describe("UserFavoritesController", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.getBaseURL.mockReturnValue("http://localhost:8080");
    })