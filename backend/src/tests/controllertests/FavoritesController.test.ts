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

    test("Return_AllUserFavorites_With200Status", async () => {
        mocks.findAll.mockResolvedValue([
            { id: "01a18e66-5fdb-73f6-9f36-fec1238c7d30", userId: "u1", skateparkId: "s1" },
            { id: "01a18e66-5fd8-76d4-a0d8-ac475e2d340c", userId: "u2", skateparkId: "s2" },
            { id: "01a18e66-5fdb-73f6-9f37-033664a02b5a", userId: "u3", skateparkId: "s3" },
        ])
        const req = {} as Request
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
        } as unknown as Response;

        await UserFavoritesController.getFavorites(req, res);

        expect(mocks.findAll).toHaveBeenCalledOnce();
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith([
            { id: "01a18e66-5fdb-73f6-9f36-fec1238c7d30", userId: "u1", skateparkId: "s1" },
            { id: "01a18e66-5fd8-76d4-a0d8-ac475e2d340c", userId: "u2", skateparkId: "s2" },
            { id: "01a18e66-5fdb-73f6-9f37-033664a02b5a", userId: "u3", skateparkId: "s3" },
        ])
    })
    // Tagastab koik lemmikud 200 Kontrollib getFavorites meetodit et andmebaasist kutsutakse findAll ning tagastatakse staatus 200 ja lemmikute nimekiri

    test("Return_OneUserFavoriteById_With200Status", async () => {
        const favorite = {
            id: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",
            userId: "user-1",
            skateparkId: "skatepark-1",
        }
        const req = {
            params: {
                id: favorite.id
            }
        } as unknown as Request
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
        } as unknown as Response
        mocks.findByPk.mockResolvedValue(favorite)

        await UserFavoritesController.getFavoriteById(req, res)

        expect(mocks.findByPk).toHaveBeenCalledExactlyOnceWith(favorite.id)
        expect(res.status).toHaveBeenCalledWith(200)
        expect(res.send).toHaveBeenCalledWith(favorite)
    })
    // Tagastab uhe lemmiku ID jargi 200 Kontrollib getFavoriteById meetodit et findByPk kutsutakse oige IDga ja tagastatakse leitud kirje staatusega 200

    test("Return_CreatedUserFavorite_With201Status", async () => {
        const id = uuidv7()
        mocks.create.mockResolvedValue({ id })
        const req = {
            protocol: "http",
            get: vi.fn(() => "localhost:8080"),
            body: {
                userId: "user-1",
                skateparkId: "skatepark-1",
            }
        } as unknown as Request
        const res = {
            location: vi.fn().mockReturnThis(),
            sendStatus: vi.fn().mockReturnThis(),
        } as unknown as Response

        await UserFavoritesController.create(req, res)

        expect(mocks.create).toHaveBeenCalledOnce()
        expect(res.location).toHaveBeenCalledWith(`http://localhost:8080/usercollections/${id}`)
        expect(res.sendStatus).toHaveBeenCalledWith(201)
    })
    // Loob uue lemmiku 201 Kontrollib create meetodit et kirje salvestatakse andmebaasi seatakse Location pais ja tagastatakse staatus 201

    test("Return_UpdatedUserFavoriteById_With200Status", async () => {
        const favorite = {
            id: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",
            userId: "user-1",
            skateparkId: "skatepark-1",
            update: vi.fn().mockResolvedValue(undefined),
        };

        mocks.findByPk.mockResolvedValue(favorite);

        const req = {
            params: {
                id: favorite.id,
            },
            body: {
                skateparkId: "skatepark-2",
            },
        } as unknown as Request;

        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
        } as unknown as Response;

        await UserFavoritesController.update(req, res);

        expect(mocks.findByPk).toHaveBeenCalledWith(favorite.id);
        expect(favorite.update).toHaveBeenCalledOnce();
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith(favorite);
    });
    // Uuendab lemmikut ID jargi 200 Kontrollib update meetodit et kirje leitakse kutsutakse favorite update ja tagastatakse staatus 200 koos uuendatud objektiga

    test("Return_NoContentOnDelete_With204Status", async () => {
        const thisid = "01a18e66-5fdb-73f6-9f36-fec1238c7d30"
        const favorite = {
            id: thisid,
            destroy: vi.fn().mockResolvedValue(undefined)
        }
        mocks.findByPk.mockResolvedValue(favorite)
        const req = {
            params: {
                id: thisid
            }
        } as unknown as Request
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
            sendStatus: vi.fn().mockReturnThis(),
        } as unknown as Response

        await UserFavoritesController.remove(req, res)

        expect(mocks.findByPk).toHaveBeenCalledWith(thisid)
        expect(favorite.destroy).toHaveBeenCalledOnce();
        expect(res.sendStatus).toHaveBeenCalledWith(204);
    })
    // Kustutab lemmiku ID jargi 204 Kontrollib remove meetodit et kirje leitakse kutsutakse destroy ja tagastatakse staatus 204

    test("Return_404_WhenFavoriteNotFound", async () => {
        const id = "nonexistent-id"
        mocks.findByPk.mockResolvedValue(null)

        const req = {
            params: { id }
        } as unknown as Request

        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
        } as unknown as Response

        await UserFavoritesController.getFavoriteById(req, res)

        expect(mocks.findByPk).toHaveBeenCalledWith(id)
        expect(res.status).toHaveBeenCalledWith(404)
        expect(res.send).toHaveBeenCalledWith({ error: "Favorite not found" })
    })
    // Lemmikut ei leita 404 Kontrollib getFavoriteById kaitumist kui antud IDga kirjet ei leidu ning tagastatakse staatus 404 ja veateade

    test("Return_MissingParameters_With400Status", async () => {
        const req = {
            body: {
                userId: "user-1",
            },
        } as unknown as Request;

        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
        } as unknown as Response;

        await UserFavoritesController.create(req, res);

        expect(mocks.create).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith({ error: "Missing parameters, please review data" });
    });
    // Vajalikud parameetrid puuduvad loomisel 400 Kontrollib create meetodit kui skateparkId on puudu andmebaasi loomist ei tehta ja tagastatakse 400

    test("Return_InternalServerError_WhenDeleteThrows", async () => {
        const id = "01a18e66-5fdb-73f6-9f36-fec1238c7d30"
        const favorite = {
            id,
            destroy: vi.fn().mockRejectedValue(new Error("Delete failed")),
        }
        mocks.findByPk.mockResolvedValue(favorite)

        const req = {
            params: { id }
        } as unknown as Request

        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
        } as unknown as Response

        await UserFavoritesController.remove(req, res)

        expect(res.status).toHaveBeenCalledWith(500)
        expect(res.send).toHaveBeenCalledWith({
            error: "Internal server error while removing favorite",
            details: "Delete failed",
        })
    })
    // Kustutamisel tekkinud serveriviga 500 Kontrollib remove meetodit kui favorite destroy viskab vea ja veendub et tagastatakse staatus 500 koos veadetailidega
})