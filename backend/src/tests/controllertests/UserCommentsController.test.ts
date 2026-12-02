import { describe, it, expect, vi, test, beforeEach } from "vitest";
import type { Request, Response } from "express";
import { v7 as uuidv7 } from "uuid";


const mocks = vi.hoisted(() => ({
    findAll: vi.fn(),
    findByPk: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    destroy: vi.fn(),
}))


vi.mock("../../db.ts", () => ({
    db: {
        comments: {
            findAll: mocks.findAll,
            findByPk: mocks.findByPk,
            create: mocks.create,
            update: mocks.update,
            destroy: mocks.destroy,
        }
    }
}))


import _UserCommentsController from "../../controllers/UserCommentsController.ts"
import UserCommentsController from "../../controllers/UserCommentsController.ts";


describe("UserCommentsController", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    })


    test("Return_AllComments_With200Status", async () =>{
        //ülesseade
        mocks.findAll.mockResolvedValue(
            [
                {commentsID: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",content:"vi-comment-test1"},
                {commentsID: "01a18e66-5fd8-76d4-a0d8-ac475e2d340c",content:"vi-comment-test2"},
                {commentsID: "01a18e66-5fdb-73f6-9f37-033664a02b5a",content:"vi-comment-test3"}
            ]
        )
        const req = {} as Request
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;


        //tegevus
        await _UserCommentsController.GetAll(req, res);


        //kontroll
        expect(mocks.findAll).toHaveBeenCalledOnce();
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith([
                {commentsID: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",content:"vi-comment-test1"},
                {commentsID: "01a18e66-5fd8-76d4-a0d8-ac475e2d340c",content:"vi-comment-test2"},
                {commentsID: "01a18e66-5fdb-73f6-9f37-033664a02b5a",content:"vi-comment-test3"}
            ])
    })


    test("Return_OneCommentById_With200Status" , async() =>{
        const comment =
        {
            commentsID: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",
            userID: String(),
            skateparkID: String(),
            content: String(),
            is_hidden: Boolean()
        }
        const req = {
            params: {
                id: comment.commentsID
            }
        } as unknown as Request
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
        } as unknown as Response
        mocks.findByPk.mockResolvedValue(comment)


        await _UserCommentsController.getCommentById(req,res)


        expect (mocks.findByPk).toHaveBeenCalledExactlyOnceWith(comment.commentsID)
        expect(res.status).toHaveBeenCalledWith(200)
        expect(res.send).toHaveBeenCalledWith(comment)
    })


    test("Return_CreatedComment_With201Status", async () =>{
        const createdComment = { commentsID: "4717630-7e57-4cad-9bb1-53ca7d348300" };
        mocks.create.mockResolvedValue(createdComment);
            const id = createdComment.commentsID;
            const req = {
                protocol: "http",
                get: vi.fn(() => "localhost:8080"),
                body: {
                    userID: "vi-user-test5",
                    skateparkID: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",
                    content: "interesting",
                    is_hidden: false,
                }
            } as unknown as Request
            const res = {
                location: vi.fn().mockReturnThis(),
                status: vi.fn().mockReturnThis(),
                send: vi.fn().mockReturnThis(),
            } as unknown as Response


            await UserCommentsController.create(req,res)


            expect(mocks.create).toHaveBeenCalledOnce()
            expect(res.location).toHaveBeenCalledWith(`http://localhost:8080/comments/${id}`)
            expect(res.status).toHaveBeenCalledWith(201)
            expect(res.send).toHaveBeenCalledWith(createdComment)
    })
    
        test("Return_ModifiedCommentById_With200Status", async () => {
        const comment = {
            commentsID: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",
            userID: "vi-user-test1",
            skateparkID: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",
            content: "Interesting",
            is_hidden: false,
            update: vi.fn(),
        };


        mocks.findByPk.mockResolvedValue(comment);


        const req = {
            params: {
                id: comment.commentsID,
            },
            body: {
                content: "Interesting",
                is_hidden: false,
            },
        } as unknown as Request;


        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
        } as unknown as Response;


        await _UserCommentsController.modifyByID(req, res);


        expect(mocks.findByPk).toHaveBeenCalledWith(comment.commentsID);
        expect(comment.update).toHaveBeenCalledOnce();
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith({
            message: "Comment successfully updated",
            comment,
        });
    });


    test("Return_MessageOnDelete_With200Status", async() => {
        const thisid = "01a18e66-5fdb-73f6-9f36-fec1238c7d30"
        const comment = {
            commentsID: thisid,
            destroy: vi.fn().mockResolvedValue(undefined)
        }
        mocks.findByPk.mockResolvedValue(comment)
        const req = {
            params: {
                id: thisid
            }
        } as unknown as Request
        const res = {
            status:vi.fn().mockReturnThis(),
            send:vi.fn().mockReturnThis(),
        } as unknown as Response


        //äksioñ
        await _UserCommentsController.deleteByID(req, res)
    })

        //kontrollib create töötab aliaste väljadega (userId, SkateparkID, Content) ja paneb is_hidden ise falseiks.
        test("Create_Comment_WithAlias_DefaultHidden_With201Status", async () => {
            const createdComment = {
                commentsID: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",
                userID: "vi-user-test1",
                skateparkID: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",
                content: "written via aliases",
                is_hidden: false,
            };
            mocks.create.mockResolvedValue(createdComment);
    
            
            const req = {
                protocol: "http",
                get: vi.fn(() => "localhost:8080"),
                body: {
                    userId: "vi-user-test1",
                    SkateparkID: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",
                    Content: "written via aliases",
                }
            } as unknown as Request;
            const res = {
                location: vi.fn().mockReturnThis(),
                status: vi.fn().mockReturnThis(),
                send: vi.fn().mockReturnThis(),
            } as unknown as Response;
    
            await UserCommentsController.create(req, res);
    
            expect(mocks.create).toHaveBeenCalledExactlyOnceWith({
                commentsID: expect.any(String),
                userID: "vi-user-test1",
                skateparkID: "01a18e66-5fdb-73f6-9f36-fec1238c7d30",
                content: "written via aliases",
                is_hidden: false,
            });
            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.send).toHaveBeenCalledWith(createdComment);
        })

        //kontrollib, et getCommentById tagastab 404, kui kommentaari id'd ei leita.
        test("Return_CommentById_NotFound_With404Status", async () => {
            mocks.findByPk.mockResolvedValue(null);

            const req = { params: { id: "01a18e66-5fdb-73f6-9f36-fec1238c7d30" } } as unknown as Request;
            const res = {
                status: vi.fn().mockReturnThis(),
                send: vi.fn().mockReturnThis(),
            } as unknown as Response;

            await _UserCommentsController.getCommentById(req, res);

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.send).toHaveBeenCalledWith({ error: "Comment not found" });
        })

        //kontrollib, et GetAll tagastab 500, kui andmebaasipäring ebaõnnestub.
        test("Return_AllComments_With500_OnDatabaseError", async () => {
            mocks.findAll.mockRejectedValue(new Error("db down"));

            const req = {} as Request;
            const res = {
                status: vi.fn().mockReturnThis(),
                send: vi.fn().mockReturnThis(),
            } as unknown as Response;

            await _UserCommentsController.GetAll(req, res);

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.send).toHaveBeenCalledWith({
                error: "Internal server error while fetching comments list",
                details: "db down",
            });
        })
})


//write test