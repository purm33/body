import {TEACHER,teacher} from './net.js';
addEventListener('hashchange',()=>location.reload());
if(TEACHER) teacher(); else require('./main.js');
