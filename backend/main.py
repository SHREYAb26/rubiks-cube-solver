from fastapi import FastAPI
import kociemba

app = FastAPI()

@app.get("/")
def root():
    return {"status":"Rubik's Cube solver API running"}

@app.post("/solve")
def solve(cube:dict):
    cube_string = cube["state"]
    solution = kociemba.solve(cube_string)
    return {"solution":solution}
