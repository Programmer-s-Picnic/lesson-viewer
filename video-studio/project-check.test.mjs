import test from "node:test";
import assert from "node:assert/strict";
import {inspectProject} from "./project-check.mjs";
test("unknown or invalid root stops safely",()=>{assert.equal(inspectProject(null).errors.length,1);assert.equal(inspectProject({format:"unknown"}).studio,null)});
test("lesson routes and detects Python",()=>{const r=inspectProject({format:"lwc-classroom-project",version:1,project:{title:"Demo",learningObjectives:["Run Python"]},scenes:[{actions:[{parallel:[{action:"pythonRun"}]}]}]});assert.equal(r.studio,"classroom2");assert.equal(r.errors.length,0);assert.ok(r.warnings.some(w=>w.includes("Python")))});
test("timed exercise catches gaps and bad cues",()=>{const r=inspectProject({format:"lwc-classroom-exercise-project",version:1,project:{title:"Morning",duration:10},scenes:[{start:1,duration:5,cues:[{at:5,text:"x"}]}]});assert.equal(r.studio,"yoga");assert.equal(r.errors.length,3)});
test("Nidra routes by title",()=>{const r=inspectProject({format:"lwc-classroom-exercise-project",version:1,project:{title:"योग निद्रा",duration:1800},scenes:[{start:0,duration:1800,cues:[]}]});assert.equal(r.studio,"nidra");assert.equal(r.errors.length,0)});
test("Shorts checks every language independently",()=>{const r=inspectProject({schema:"lwc-shorts-factory/1",duration:10,versions:{en:{scenes:[{start:0,duration:10}]},hi:{scenes:[{start:1,duration:9}]}}});assert.equal(r.studio,"shorts-factory");assert.equal(r.errors.length,2)});
test("Singing uses events and sequential durations",()=>{const r=inspectProject({format:"lwc-singing-project",version:1,project:{title:"Singing",duration:10},scenes:[{duration:10,events:[]}]});assert.equal(r.studio,"singing");assert.equal(r.errors.length,0)});
