import {defineConfig} from '@playwright/test';
const port=Number(process.env.TEST_PORT||3000);
export default defineConfig({
 testDir:'./tests/e2e',
 fullyParallel:false,
 workers:1,
 timeout:60000,
 reporter:'list',
 use:{baseURL:'http://localhost:'+port,channel:'chrome',launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},trace:'retain-on-failure'}
});