
import {Login} from "./components/login";
import {Main} from "./components/main";
import {Operations} from "./components/operations";
import {Categories} from "./components/categories";
import {RouteType} from "./types/route.type";


export class Router {

    readonly contentElement : HTMLElement|null;
    readonly stylesElement : HTMLElement|null;
    private routes: RouteType[] ;

    constructor() {
        this.contentElement = document.getElementById('content');
        this.stylesElement = document.getElementById('styles');

        this.routes = [
            {
                route: '#/',
                template: 'templates/login.html',
                styles: 'styles/css/login.css',
                load: () => {
                    new Login('login');
                }
            },
            {
                route: '#/registration',
                template: 'templates/registration.html',
                styles: 'styles/css/login.css',
                load: () => {
                    new Login('signup');
                }
            },
            {
                route: '#/main',
                template: 'templates/main.html',
                styles: 'styles/css/main.css',
                load: () => {
                    new Main();
                }
            },
            {
                route: '#/operations',
                template: 'templates/operations.html',
                styles: 'styles/css/operations.css',
                load: () => {
                    new Operations();
                }
            },
            {
                route: '#/income',
                template: 'templates/income.html',
                styles: '',
                load: () => {
                    new Categories('income');
                }
            },
            {
                route: '#/expense',
                template: 'templates/expense.html',
                styles: '',
                load: () => {
                    new Categories('expense');
                }
            },
        ]
    }

    public async openRoute():Promise<void> {
        // const urlRoute = window.location.hash.split('?')[0];
        // if (urlRoute === '#/logout') {
        //     await Auth.logout();
        //     window.location.href = '#/';
        //     return false;
        // }

        const urlRoute:string = window.location.hash;

        const newRoute: RouteType|undefined = this.routes.find(item => {
            return item.route === urlRoute;
        })

        if (!newRoute) {
            window.location.href ='#/';
            return;
        }

        if (!this.contentElement || !this.stylesElement) {
            if (urlRoute === '#/') {
                return;
            } else {
                window.location.href ='#/';
                return;
            }
        }

        this.contentElement.innerHTML = await fetch ( newRoute.template).then(response => response.text());
        this.stylesElement.setAttribute('href', newRoute.styles);

        // const userInfo: UserInfoType |null = Auth.getUserInfo();
        // const accessToken :string| null = localStorage.getItem(Auth.accessTokenKey);
        // if (userInfo && accessToken) {
        //     this.profileElement.style.display ='flex';
        //     this.profileFullNameElement.innerText = userInfo.fullName;
        // } else {
        //     this.profileElement.style.display ='none';
        // }


        newRoute.load();
    }

}
